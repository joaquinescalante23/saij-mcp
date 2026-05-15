import { jest } from "@jest/globals";
import { graphService } from "../src/services/graph-service.js";
import { documentService } from "../src/services/document-service.js";

describe("GraphService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should extract normative and case relationships", async () => {
    jest.spyOn(documentService, "getDocumentMetadata").mockResolvedValue({
      uuid: "test-guid",
      extra: {
        "normativa-citada": [
          { "id-infojus": "LNS1", nombre: "Ley 1", uuid: "u1" }
        ],
        "fallos-relacionados": [
          { "id-infojus": "FA1", caratula: "Caso 1", uuid: "u2" }
        ]
      }
    } as any);

    const relations = await graphService.getRelatedDocuments("test-guid");
    
    expect(relations).toHaveLength(2);
    expect(relations[0].type).toBe("Normativa Citada");
    expect(relations[0].id_saij).toBe("LNS1");
    expect(relations[1].type).toBe("Fallo Relacionado");
    expect(relations[1].description).toBe("Caso 1");
  });

  test("should handle empty relationships gracefully", async () => {
    jest.spyOn(documentService, "getDocumentMetadata").mockResolvedValue({
      uuid: "test-guid",
      extra: {}
    } as any);

    const relations = await graphService.getRelatedDocuments("test-guid");
    expect(relations).toEqual([]);
  });
});
