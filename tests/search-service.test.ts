import { jest } from "@jest/globals";
import { searchService } from "../src/services/search-service.js";
import { apiClient } from "../src/services/api-client.js";
import { documentService } from "../src/services/document-service.js";
import { Jurisdiccion, Materia } from "../src/types/saij.js";

describe("SearchService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockSearchResponse = (total: number, results: Array<{ uuid: string }>) => ({
    queryObjectData: { offset: 0, pageSize: 20 },
    searchResults: {
      totalSearchResults: total,
      documentResultList: results.map((r, i) => ({ uuid: r.uuid, documentScore: 1.0 - i * 0.1 })),
    },
  });

  describe("searchJurisprudencia", () => {
    test("should build correct filter and return results", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(2, [
        { uuid: "jur-1" },
        { uuid: "jur-2" },
      ]) as any);

      const results = await searchService.searchJurisprudencia({
        query: "daños y perjuicios",
        jurisdiccion: Jurisdiccion.NACIONAL,
        materia: Materia.DERECHO_CIVIL,
        offset: 0,
        pageSize: 10,
      });

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({
          f: expect.stringMatching(/.*Jurisdicción\/Nacional.*/),
        }),
      }));

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({
          f: expect.stringMatching(/.*Tema\/Derecho civil\[3,1\].*/),
        }),
      }));

      expect(results.total_results).toBe(2);
      expect(results.results).toHaveLength(2);
      expect(results.results[0].uuid).toBe("jur-1");
    });
  });

  describe("searchLegislacion", () => {
    test("should build correct filter and return results", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(1, [{ uuid: "leg-1" }]) as any);

      const results = await searchService.searchLegislacion({
        query: "consumidor",
        offset: 0,
        pageSize: 5,
      });

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.any(Object));
      expect(results.total_results).toBe(1);
      expect(results.results[0].uuid).toBe("leg-1");
    });
  });

  describe("searchDoctrina", () => {
    test("should build correct filter and return results", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(3, [
        { uuid: "doc-1" },
        { uuid: "doc-2" },
        { uuid: "doc-3" },
      ]) as any);

      const results = await searchService.searchDoctrina({
        query: "responsabilidad civil",
        offset: 0,
        pageSize: 20,
      });

      expect(results.total_results).toBe(3);
      expect(results.results).toHaveLength(3);
    });
  });

  describe("searchDictamenes", () => {
    test("should build correct filter and return results", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(1, [{ uuid: "dict-1" }]) as any);

      const results = await searchService.searchDictamenes({
        query: "PTN",
        offset: 0,
      });

      expect(results.total_results).toBe(1);
    });
  });

  describe("searchBiblioteca", () => {
    test("should search with biblioteca digital filter", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(5, [{ uuid: "bib-1" }]) as any);

      const results = await searchService.searchBiblioteca({
        query: "historia",
        offset: 0,
      });

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({
          f: expect.stringContaining("Biblioteca digital"),
        }),
      }));
    });
  });

  describe("getNovedades", () => {
    test("should search with novedades filter and short cache TTL", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(10, [
        { uuid: "nov-1" },
        { uuid: "nov-2" },
      ]) as any);

      const results = await searchService.getNovedades(5);

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({
          f: expect.stringContaining("Novedad"),
          p: "5",
          v: "detallada",
        }),
        cacheTtlSeconds: 60,
      }));

      expect(results.total_results).toBe(10);
    });
  });

  describe("suggestTerms", () => {
    test("should return suggestions from API", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(JSON.stringify(["daños", "daño moral", "daño material"]) as any);

      const suggestions = await searchService.suggestTerms("daño", 3);

      expect(apiClient.get).toHaveBeenCalledWith("/suggest", expect.objectContaining({
        params: {
          key: "daño",
          amount: "3",
          suggesterName: "suggest",
        },
      }));

      expect(suggestions).toHaveLength(3);
      expect(suggestions[0]).toBe("daños");
    });

    test("should return empty array on parse error", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue("invalid json" as any);

      const suggestions = await searchService.suggestTerms("test");

      expect(suggestions).toEqual([]);
    });

    test("should return empty array if response is not an array", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(JSON.stringify({ not: "array" }) as any);

      const suggestions = await searchService.suggestTerms("test");

      expect(suggestions).toEqual([]);
    });
  });

  describe("resolveCitation", () => {
    test("should resolve law number pattern", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(1, [{ uuid: "law-uuid" }]) as any);
      jest.spyOn(documentService, "getFullDocument").mockResolvedValue({
        metadata: { id_saij: "LNS0004240", uuid: "law-uuid", document_type: "legislacion" as any, extra: {} },
        texto_completo: "Texto de la ley...",
      });

      const result = await searchService.resolveCitation("Busca la Ley 24.240");

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({ r: "24240" }),
      }));

      expect(documentService.getFullDocument).toHaveBeenCalledWith("law-uuid");
      expect((result as any).metadata.id_saij).toBe("LNS0004240");
    });

    test("should resolve codigo civil pattern", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(1, [{ uuid: "codigo-uuid" }]) as any);
      jest.spyOn(documentService, "getFullDocument").mockResolvedValue({
        metadata: { id_saij: "LEG001", uuid: "codigo-uuid", document_type: "legislacion" as any, extra: {} },
        texto_completo: "Código Civil y Comercial",
      });

      const result = await searchService.resolveCitation("Código Civil");

      expect((result as any).results).toHaveLength(1);
    });

    test("should fallback to raw search for unrecognized patterns", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(2, [
        { uuid: "res-1" },
        { uuid: "res-2" },
      ]) as any);

      const result = await searchService.resolveCitation("Criterio sobre IA");

      expect(apiClient.get).toHaveBeenCalledWith("/busqueda", expect.objectContaining({
        params: expect.objectContaining({
          r: "Criterio sobre IA",
          p: "5",
        }),
      }));

      expect((result as any).results).toHaveLength(2);
    });
  });

  describe("parseResponse", () => {
    test("should parse empty response correctly", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue(mockSearchResponse(0, []) as any);

      const results = await searchService.searchJurisprudencia({ query: "test" });

      expect(results.total_results).toBe(0);
      expect(results.results).toEqual([]);
      expect(results.offset).toBe(0);
      expect(results.page_size).toBe(20);
    });

    test("should parse response with expanded query", async () => {
      jest.spyOn(apiClient, "get").mockResolvedValue({
        queryObjectData: { offset: 0, pageSize: 20 },
        searchResults: {
          totalSearchResults: 1,
          documentResultList: [{ uuid: "res-1", documentScore: 0.9 }],
          expandedQuery: "daños Y perjuicios Y responsabilidad",
        },
      } as any);

      const results = await searchService.searchJurisprudencia({ query: "daños" });

      expect(results.expanded_query).toBe("daños Y perjuicios Y responsabilidad");
    });
  });
});
