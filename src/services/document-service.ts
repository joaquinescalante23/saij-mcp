import { apiClient } from "./api-client.js";
import {
  Document,
  DocumentMetadata,
  DocumentMetadataSchema,
  DocumentType,
} from "../types/saij.js";
import pdf from "pdf-parse";
import { createWorker } from "tesseract.js";
import { CONFIG } from "../config.js";

interface RawDocumentData {
  document?: {
    content?: Record<string, unknown>;
  };
}

/**
 * DocumentService handles fetching full document content and metadata.
 * It implements specialized extraction logic for different document types.
 */
export class DocumentService {
  /**
   * Fetches and parses the raw document data from the API.
   */
  private async fetchRawDocument(guid: string): Promise<RawDocumentData> {
    const responseData = await apiClient.get<string>(`/view-document?guid=${guid}`);
    
    if (!responseData) {
      throw new Error(`Document not found: ${guid}`);
    }

    return JSON.parse(responseData);
  }

  /**
   * Fetches document metadata by GUID.
   */
  async getDocumentMetadata(guid: string): Promise<DocumentMetadata> {
    const docData = await this.fetchRawDocument(guid);
    const content = docData.document?.content || {};

    return this.parseMetadata(content, guid);
  }

  /**
   * Fetches full document content including text extraction from various sources.
   * Single API call — reuses data for both metadata and content extraction.
   */
  async getFullDocument(guid: string): Promise<Document> {
    const docData = await this.fetchRawDocument(guid);
    const content = docData.document?.content || {};

    const metadata = this.parseMetadata(content, guid);
    const result: Document = {
      metadata,
      texto_completo: null,
    };

    switch (metadata.document_type) {
      case DocumentType.JURISPRUDENCIA:
        await this.extractJurisprudenciaText(content, metadata, result);
        break;

      case DocumentType.LEGISLACION:
        this.extractLegislacionText(content, result);
        break;

      case DocumentType.SUMARIO:
        this.extractSumarioText(content, result);
        break;

      default:
        result.texto_completo = (content.texto || content.sumario || content["texto-completo"]) as string | null;
    }

    return result;
  }

  /**
   * Extracts text for jurisprudencia documents with PDF/OCR fallback.
   */
  private async extractJurisprudenciaText(
    content: Record<string, unknown>,
    metadata: DocumentMetadata,
    result: Document,
  ): Promise<void> {
    const texto = content.texto as string | undefined;
    if (texto && texto.length > CONFIG.OCR_MIN_TEXT_LENGTH) {
      result.texto_completo = texto;
      return;
    }

    if (!metadata.pdf_url) return;

    try {
      const pdfBuffer = await apiClient.get<Buffer>(metadata.pdf_url.replace(CONFIG.BASE_URL, ""), {
        responseType: "arraybuffer",
      });
      const pdfData = await pdf(pdfBuffer);
      
      if (pdfData.text && pdfData.text.trim().length > CONFIG.OCR_MIN_TEXT_LENGTH) {
        result.texto_completo = pdfData.text;
      } else {
        // OCR Fallback for scanned PDFs
        console.error(`PDF for ${metadata.uuid} seems to be a scanned image. Starting OCR...`);
        const worker = await createWorker("spa");
        const { data: { text } } = await worker.recognize(pdfBuffer);
        await worker.terminate();
        
        if (text && text.length > CONFIG.OCR_MIN_RESULT_LENGTH) {
          result.texto_completo = `[EXTRACTED VIA OCR]\n${text}`;
        }
      }
    } catch (error) {
      console.error(`Failed to parse PDF or perform OCR for ${metadata.uuid}:`, error);
    }
  }

  /**
   * Extracts text for legislation documents by concatenating articles.
   */
  private extractLegislacionText(content: Record<string, unknown>, result: Document): void {
    const articulos = content.articulo;
    if (Array.isArray(articulos)) {
      result.texto_completo = articulos
        .map((art: Record<string, unknown>) => {
          const num = art["numero-articulo"] || "";
          const text = art["texto-articulo"] || "";
          return `Artículo ${num}\n${text}`;
        })
        .join("\n\n");
    } else if (articulos && typeof articulos === "object") {
      const num = (articulos as Record<string, unknown>)["numero-articulo"] || "";
      const text = (articulos as Record<string, unknown>)["texto-articulo"] || "";
      result.texto_completo = `Artículo ${num}\n${text}`;
    }
  }

  /**
   * Extracts text for sumario documents, cleaning [[p]] tags.
   */
  private extractSumarioText(content: Record<string, unknown>, result: Document): void {
    const sumarioTexto = (content.texto || content.sumario) as string | undefined;
    if (sumarioTexto) {
      result.texto_completo = sumarioTexto.replace(/\[\[p\]\]/g, "\n");
    }
  }

  /**
   * Retrieves a specific section or article from a large document.
   */
  async getDocumentSection(
    guid: string,
    options: { articleNumber?: string; sectionTitle?: string }
  ): Promise<{ metadata: DocumentMetadata; section_text: string | null }> {
    const docData = await this.fetchRawDocument(guid);
    const content = docData.document?.content || {};
    const metadata = this.parseMetadata(content, guid);

    let sectionText: string | null = null;

    if (metadata.document_type === DocumentType.LEGISLACION) {
      const articulos = content.articulo;
      if (Array.isArray(articulos)) {
        if (options.articleNumber) {
          const art = articulos.find(
            (a: Record<string, unknown>) => String(a["numero-articulo"]) === options.articleNumber
          );
          if (art) {
            sectionText = `Artículo ${art["numero-articulo"]}\n${art["texto-articulo"]}`;
          }
        } else if (options.sectionTitle) {
          const matched = articulos.filter((a: Record<string, unknown>) => 
            ((a["texto-articulo"] || "") as string).toLowerCase().includes(options.sectionTitle!.toLowerCase())
          );
          if (matched.length > 0) {
            sectionText = matched
              .map((a: Record<string, unknown>) => `Artículo ${a["numero-articulo"]}\n${a["texto-articulo"]}`)
              .join("\n\n");
          }
        }
      }
    }

    return { metadata, section_text: sectionText };
  }

  /**
   * Internal parser for document metadata, matching Python logic.
   */
  private parseMetadata(content: any, guid: string): DocumentMetadata {
    const id_saij = content["id-infojus"] || "";
    const docType = this.inferDocumentType(content);

    const textoDoc = content["texto-doc"] || {};
    const pdfUuid = textoDoc.uuid;
    const pdfFilename = textoDoc["file-name"];
    let pdfUrl = null;

    if (pdfUuid && pdfFilename) {
      pdfUrl = `${CONFIG.BASE_URL}/descarga-archivo?guid=${pdfUuid}&name=${encodeURIComponent(pdfFilename)}`;
    }

    const standardFields = new Set([
      "id-infojus", "tribunal", "fecha", "actor", "sobre", 
      "magistrados", "numero-fallo", "provincia", "tipo-fallo", 
      "texto-doc", "sumario", "numero-norma", "numero-doctrina", 
      "numero-dictamen", "titulo", "titulo-norma", "texto", "articulo"
    ]);

    const extra: Record<string, any> = {};
    for (const key in content) {
      if (!standardFields.has(key)) {
        extra[key] = content[key];
      }
    }

    const metadata = {
      id_saij,
      uuid: guid,
      document_type: docType,
      tribunal: content.tribunal,
      fecha: content.fecha,
      caratula: this.buildCaratula(content),
      sumario: content.sumario,
      magistrates: content.magistrados,
      numero_fallo: content["numero-fallo"],
      fuero: this.inferFuero(content.tribunal || ""),
      provincia: content.provincia,
      tipo_fallo: content["tipo-fallo"],
      pdf_url: pdfUrl,
      pdf_uuid: pdfUuid,
      pdf_filename: pdfFilename,
      extra,
    };

    return DocumentMetadataSchema.parse(metadata);
  }

  private inferDocumentType(content: any): DocumentType {
    if (content["texto-doc"]) return DocumentType.JURISPRUDENCIA;
    if (content["numero-norma"]) return DocumentType.LEGISLACION;
    if (content["numero-doctrina"]) return DocumentType.DOCTRINA;
    if (content["numero-dictamen"]) return DocumentType.DICTAMEN;
    if (content.sumario) return DocumentType.SUMARIO;
    return DocumentType.UNKNOWN;
  }

  private buildCaratula(content: any): string | null {
    const actor = content.actor || "S/C";
    const sobre = content.sobre || "S/D";
    if (actor === "S/C" && sobre === "S/D") {
      return content.titulo || content["titulo-norma"] || null;
    }
    return `${actor} s/ ${sobre}`;
  }

  private inferFuero(tribunal: string): string | null {
    if (!tribunal) return null;
    const upper = tribunal.toUpperCase();
    if (upper.includes("CORTE SUPREMA") || upper.includes("CSJN")) return "csjn";
    if (upper.includes("CASACION PENAL")) return "casacion_penal_federal";
    if (upper.includes("CONTENCIOSO ADMINISTRATIVO")) return "contencioso_administrativo_federal";
    if (upper.includes("CRIMINAL Y CORRECCIONAL FEDERAL")) return "criminal_federal";
    if (upper.includes("CRIMINAL Y CORRECCIONAL")) return "criminal_nacional";
    if (upper.includes("CIVIL")) return "civil";
    if (upper.includes("COMERCIAL")) return "comercial";
    if (upper.includes("TRABAJO") || upper.includes("LABORAL")) return "laboral";
    if (upper.includes("PENAL")) return "penal";
    return null;
  }
}

// Export a singleton instance
export const documentService = new DocumentService();
