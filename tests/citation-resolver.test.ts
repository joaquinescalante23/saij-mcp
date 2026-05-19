import { jest } from "@jest/globals";
import { searchService } from "../src/services/search-service.js";
import { apiClient } from "../src/services/api-client.js";
import { documentService } from "../src/services/document-service.js";

describe("SearchService - resolveCitation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should resolve 'Ley 24.240' correctly", async () => {
    // Mock search response
    jest.spyOn(apiClient, "get").mockResolvedValue({
      queryObjectData: { offset: 0, pageSize: 20 },
      searchResults: {
        totalSearchResults: 1,
        documentResultList: [{ uuid: "law-uuid", documentScore: 1.0 }]
      }
    } as any);

    // Mock document retrieval
    jest.spyOn(documentService, "getFullDocument").mockResolvedValue({
      metadata: { id_saij: "LNS0004240", uuid: "law-uuid" },
      texto_completo: "Texto de la ley..."
    } as any);

    const result = await searchService.resolveCitation("Busca la Ley 24.240");
    
    // Verify search was called with '24240'
    expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
      params: expect.objectContaining({ r: "24240" })
    }));
    
    expect((result as any).metadata.id_saij).toBe("LNS0004240");
  });

  test("should fallback to raw search for complex text", async () => {
    jest.spyOn(apiClient, "get").mockResolvedValue({
      queryObjectData: { offset: 0, pageSize: 20 },
      searchResults: { totalSearchResults: 0, documentResultList: [] }
    } as any);

    await searchService.resolveCitation("Criterio sobre IA");
    
    expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
      params: expect.objectContaining({ r: "Criterio sobre IA" })
    }));
  });
});
