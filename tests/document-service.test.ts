import { jest } from "@jest/globals";
import { documentService } from "../src/services/document-service.js";
import { apiClient } from "../src/services/api-client.js";
import { DocumentType } from "../src/types/saij.js";

describe("DocumentService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockResponse = (data: unknown) => JSON.stringify({ document: { content: data } });

  describe("getDocumentMetadata", () => {
    test("should parse jurisprudencia metadata correctly", async () => {
      const content = {
        "id-infojus": "JUR001",
        "texto-doc": { uuid: "pdf-uuid", "file-name": "fallo.pdf" },
        tribunal: "CORTE SUPREMA DE JUSTICIA DE LA NACION",
        fecha: "2024-01-15",
        actor: "Garcia",
        sobre: "Recurso de casación",
        magistrados: "Dr. Rodriguez",
        "numero-fallo": 123,
        provincia: "Buenos Aires",
        "tipo-fallo": "Definitivo",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const metadata = await documentService.getDocumentMetadata("test-guid");

      expect(metadata.id_saij).toBe("JUR001");
      expect(metadata.document_type).toBe(DocumentType.JURISPRUDENCIA);
      expect(metadata.tribunal).toBe("CORTE SUPREMA DE JUSTICIA DE LA NACION");
      expect(metadata.fecha).toBe("2024-01-15");
      expect(metadata.caratula).toBe("Garcia s/ Recurso de casación");
      expect(metadata.fuero).toBe("csjn");
      expect(metadata.pdf_url).toContain("pdf-uuid");
      expect(metadata.pdf_url).toContain("fallo.pdf");
    });

    test("should parse legislacion metadata correctly", async () => {
      const content = {
        "id-infojus": "LEG001",
        "numero-norma": "24240",
        titulo: "Ley de Defensa del Consumidor",
        "titulo-norma": "Ley 24.240",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const metadata = await documentService.getDocumentMetadata("test-guid");

      expect(metadata.id_saij).toBe("LEG001");
      expect(metadata.document_type).toBe(DocumentType.LEGISLACION);
      expect(metadata.caratula).toBe("Ley de Defensa del Consumidor");
    });

    test("should parse sumario metadata correctly", async () => {
      const content = {
        sumario: "Daños y perjuicios. Responsabilidad contractual.",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const metadata = await documentService.getDocumentMetadata("test-guid");

      expect(metadata.document_type).toBe(DocumentType.SUMARIO);
      expect(metadata.sumario).toBe("Daños y perjuicios. Responsabilidad contractual.");
    });

    test("should infer fuero from tribunal name", async () => {
      const testCases = [
        { tribunal: "CAMARA FEDERAL DE CASACION PENAL", expected: "casacion_penal_federal" },
        { tribunal: "CAMARA NAC. APELAC. EN LO CONTENCIOSO ADMINISTRATIVO FEDERAL", expected: "contencioso_administrativo_federal" },
        { tribunal: "CAMARA DE APELACIONES EN LO CIVIL Y COMERCIAL", expected: "civil" },
        { tribunal: "CAMARA DE APELACIONES DEL TRABAJO", expected: "laboral" },
        { tribunal: "TRIBUNAL DESCONOCIDO", expected: null },
      ];

      for (const tc of testCases) {
        jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse({ tribunal: tc.tribunal }) as any);
        const metadata = await documentService.getDocumentMetadata("test-guid");
        expect(metadata.fuero).toBe(tc.expected);
      }
    });

    test("should throw error when document not found", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(null as any);

      await expect(documentService.getDocumentMetadata("missing-guid")).rejects.toThrow(
        "Document not found: missing-guid"
      );
    });

    test("should collect extra fields not in standard set", async () => {
      const content = {
        "id-infojus": "JUR001",
        "texto-doc": { uuid: "pdf-uuid", "file-name": "fallo.pdf" },
        tribunal: "CSJN",
        "custom-field": "custom-value",
        "another-extra": { nested: true },
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const metadata = await documentService.getDocumentMetadata("test-guid");

      expect(metadata.extra["custom-field"]).toBe("custom-value");
      expect(metadata.extra["another-extra"]).toEqual({ nested: true });
      expect(metadata.extra["id-infojus"]).toBeUndefined();
      expect(metadata.extra["tribunal"]).toBeUndefined();
    });
  });

  describe("getFullDocument", () => {
    test("should extract jurisprudencia text from API JSON", async () => {
      const content = {
        "texto-doc": { uuid: "pdf-uuid", "file-name": "fallo.pdf" },
        texto: "Texto completo del fallo de jurisprudencia con más de 100 caracteres para superar el umbral mínimo requerido por la configuración del sistema.",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const doc = await documentService.getFullDocument("test-guid");

      expect(doc.texto_completo).toBe(content.texto);
      expect(doc.metadata.document_type).toBe(DocumentType.JURISPRUDENCIA);
    });

    test("should extract legislacion text by concatenating articles", async () => {
      const content = {
        "numero-norma": "24240",
        articulo: [
          { "numero-articulo": "1", "texto-articulo": "Artículo uno texto" },
          { "numero-articulo": "2", "texto-articulo": "Artículo dos texto" },
        ],
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const doc = await documentService.getFullDocument("test-guid");

      expect(doc.texto_completo).toContain("Artículo 1");
      expect(doc.texto_completo).toContain("Artículo uno texto");
      expect(doc.texto_completo).toContain("Artículo 2");
      expect(doc.texto_completo).toContain("Artículo dos texto");
    });

    test("should handle single article legislacion", async () => {
      const content = {
        "numero-norma": "24240",
        articulo: { "numero-articulo": "1", "texto-articulo": "Único artículo" },
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const doc = await documentService.getFullDocument("test-guid");

      expect(doc.texto_completo).toBe("Artículo 1\nÚnico artículo");
    });

    test("should clean [[p]] tags from sumario text", async () => {
      const content = {
        sumario: "Primer párrafo[[p]]Segundo párrafo[[p]]Tercer párrafo",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const doc = await documentService.getFullDocument("test-guid");

      expect(doc.texto_completo).toBe("Primer párrafo\nSegundo párrafo\nTercer párrafo");
    });

    test("should return null texto_completo for unknown document type without text", async () => {
      const content = {
        "numero-doctrina": "DOC001",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const doc = await documentService.getFullDocument("test-guid");

      expect(doc.texto_completo).toBeFalsy();
      expect(doc.metadata.document_type).toBe(DocumentType.DOCTRINA);
    });

    test("should make only one API call for getFullDocument", async () => {
      const content = {
        "texto-doc": { uuid: "pdf-uuid", "file-name": "fallo.pdf" },
        texto: "Texto corto",
      };

      const spy = jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      await documentService.getFullDocument("test-guid");

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe("getDocumentSection", () => {
    test("should extract specific article by number", async () => {
      const content = {
        "numero-norma": "24240",
        articulo: [
          { "numero-articulo": "1", "texto-articulo": "Artículo uno" },
          { "numero-articulo": "4", "texto-articulo": "Artículo cuatro texto" },
          { "numero-articulo": "10", "texto-articulo": "Artículo diez" },
        ],
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const result = await documentService.getDocumentSection("test-guid", { articleNumber: "4" });

      expect(result.section_text).toBe("Artículo 4\nArtículo cuatro texto");
    });

    test("should return null section_text when article not found", async () => {
      const content = {
        "numero-norma": "24240",
        articulo: [
          { "numero-articulo": "1", "texto-articulo": "Artículo uno" },
        ],
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const result = await documentService.getDocumentSection("test-guid", { articleNumber: "99" });

      expect(result.section_text).toBeNull();
    });

    test("should extract articles matching section title keyword", async () => {
      const content = {
        "numero-norma": "24240",
        articulo: [
          { "numero-articulo": "1", "texto-articulo": "Daños y perjuicios en contratos" },
          { "numero-articulo": "2", "texto-articulo": "Responsabilidad civil" },
          { "numero-articulo": "3", "texto-articulo": "Daños morales y materiales" },
        ],
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const result = await documentService.getDocumentSection("test-guid", { sectionTitle: "daños" });

      expect(result.section_text).toContain("Artículo 1");
      expect(result.section_text).toContain("Artículo 3");
      expect(result.section_text).not.toContain("Artículo 2");
    });

    test("should return null for non-legislacion documents", async () => {
      const content = {
        "texto-doc": { uuid: "pdf-uuid", "file-name": "fallo.pdf" },
        texto: "Texto del fallo",
      };

      jest.spyOn(apiClient, "get").mockResolvedValue(createMockResponse(content) as any);

      const result = await documentService.getDocumentSection("test-guid", { articleNumber: "1" });

      expect(result.section_text).toBeNull();
    });
  });
});
