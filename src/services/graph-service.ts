import { documentService } from "./document-service.js";

export interface LegalRelationship {
  type: string;
  guid?: string;
  description: string;
  id_saij?: string;
}

/**
 * GraphService navigates the relationships between legal documents.
 */
export class GraphService {
  /**
   * Extracts relationships from document metadata extra fields.
   * Handles both array and single-item values, with configurable description extraction.
   */
  private extractRelationships(
    extra: Record<string, unknown>,
    key: string,
    type: string,
    descriptionFn: (item: Record<string, unknown>) => string,
  ): LegalRelationship[] {
    const items = extra[key];
    if (!items) return [];
    const list = Array.isArray(items) ? items : [items];
    return list.map((item: Record<string, unknown>) => ({
      type,
      description: descriptionFn(item),
      guid: item.uuid as string | undefined,
      id_saij: item["id-infojus"] as string | undefined,
    }));
  }

  /**
   * Identifies related documents from document metadata 'extra' fields.
   */
  async getRelatedDocuments(guid: string): Promise<LegalRelationship[]> {
    const metadata = await documentService.getDocumentMetadata(guid);
    const extra = metadata.extra || {};

    return [
      ...this.extractRelationships(extra, "normativa-citada", "Normativa Citada",
        (n) => typeof n === "string" ? n : (n.titulo || n.nombre || "Norma sin título") as string),
      ...this.extractRelationships(extra, "fallos-relacionados", "Fallo Relacionado",
        (f) => (f.caratula || f.titulo || "Fallo relacionado") as string),
      ...this.extractRelationships(extra, "doctrina-relacionada", "Doctrina Relacionada",
        (d) => (d.titulo || "Artículo de doctrina") as string),
      ...this.extractRelationships(extra, "sumarios-relacionados", "Sumario Relacionado",
        (s) => (s.sumario || "Resumen relacionado") as string),
    ];
  }
}

export const graphService = new GraphService();
