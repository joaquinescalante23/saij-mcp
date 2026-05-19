import { apiClient } from "./api-client.js";
import { FilterBuilder, PRESET_FILTERS } from "./filter-builder.js";
import {
  SearchResponse,
  SearchResponseSchema,
  JurisprudenciaSearchParams,
  LegislacionSearchParams,
  DoctrinaSearchParams,
  DictamenesSearchParams,
  SearchParams,
  Document,
} from "../types/saij.js";
import { documentService } from "./document-service.js";

/**
 * SearchService provides specialized methods for searching SAIJ documents.
 * It coordinates FilterBuilder and ApiClient.
 */
export class SearchService {
  /**
   * Resolves a free-text legal citation (e.g., "Ley 24240", "Código Civil") to a document.
   */
  async resolveCitation(text: string): Promise<Document | SearchResponse> {
    // 1. Detect Law number patterns (e.g., "Ley 24.240" or "Ley 24240")
    const lawMatch = text.match(/ley\s*(\d+[\.\d+]*)/i);
    if (lawMatch) {
      const lawNumber = lawMatch[1].replace(/\./g, "");
      const results = await this.searchLegislacion({ query: lawNumber, offset: 0, pageSize: 1, view: "colapsada" });
      if (results.results.length > 0) {
        return documentService.getFullDocument(results.results[0].uuid);
      }
    }

    // 2. Detect Code patterns
    if (text.toLowerCase().includes("codigo civil")) {
      const results = await this.searchRaw(PRESET_FILTERS.codigos, { query: "Civil", offset: 0, pageSize: 1, view: "colapsada" });
      if (results.results.length > 0) {
        return documentService.getFullDocument(results.results[0].uuid);
      }
    }

    // 3. Fallback to general search
    return this.searchRaw("Total", { query: text, offset: 0, pageSize: 5, view: "colapsada" });
  }

  /**
   * Search jurisprudencia with specific filters.
   */
  async searchJurisprudencia(params: JurisprudenciaSearchParams): Promise<SearchResponse> {
    const filterStr = FilterBuilder.jurisprudencia({
      jurisdiccion: params.jurisdiccion,
      tribunal: params.tribunal,
      materia: params.materia,
      tipoDoc: params.tipoDoc,
      fechaDesde: params.fechaDesde,
      fechaHasta: params.fechaHasta,
    });

    return this.searchRaw(filterStr, params);
  }

  /**
   * Search legislacion with specific filters.
   */
  async searchLegislacion(params: LegislacionSearchParams): Promise<SearchResponse> {
    const filterStr = FilterBuilder.legislacion({
      tipoNorma: params.tipoNorma,
      jurisdiccion: params.jurisdiccion,
      estadoVigencia: params.estadoVigencia,
      organismo: params.organismo,
      tema: params.tema,
    });

    return this.searchRaw(filterStr, params);
  }

  /**
   * Search doctrina with specific filters.
   */
  async searchDoctrina(params: DoctrinaSearchParams): Promise<SearchResponse> {
    const filterStr = FilterBuilder.doctrina({
      materia: params.materia,
      autor: params.autor,
      fechaDesde: params.fechaDesde,
      fechaHasta: params.fechaHasta,
    });

    return this.searchRaw(filterStr, params);
  }

  /**
   * Search dictamenes with specific filters.
   */
  async searchDictamenes(params: DictamenesSearchParams): Promise<SearchResponse> {
    const filterStr = FilterBuilder.dictamenes({
      organismo: params.organismo,
      tema: params.tema,
    });

    return this.searchRaw(filterStr, params);
  }

  /**
   * Search the digital library.
   */
  async searchBiblioteca(params: SearchParams): Promise<SearchResponse> {
    return this.searchRaw(PRESET_FILTERS.biblioteca_digital || "Publicación/Biblioteca digital", params);
  }

  /**
   * Retrieves the latest legal news (novedades).
   * Uses a short cache TTL (60 seconds) since news is dynamic content.
   */
  async getNovedades(limit: number = 10): Promise<SearchResponse> {
    return this.searchRaw(PRESET_FILTERS.novedades || "Publicación/Novedad", {
      query: "*:*",
      pageSize: limit,
      offset: 0,
      view: "detallada",
    }, { cacheTtlSeconds: 60 });
  }

  /**
   * Generic search using a raw filter string.
   */
  async searchRaw(filterStr: string, params: SearchParams, options?: { cacheTtlSeconds?: number }): Promise<SearchResponse> {
    const queryParams = {
      o: (params.offset || 0).toString(),
      p: (params.pageSize || 20).toString(),
      f: filterStr,
      r: params.query || "*:*",
      v: params.view || "colapsada",
    };

    const data = await apiClient.get<any>("/busqueda", {
      params: queryParams,
      cacheTtlSeconds: options?.cacheTtlSeconds,
    });

    return this.parseResponse(data, params.query || "*:*");
  }

  /**
   * Provides autocomplete suggestions for legal terms or topics.
   */
  async suggestTerms(term: string, amount: number = 10): Promise<string[]> {
    const data = await apiClient.get<any>("/suggest", {
      params: {
        key: term,
        amount: amount.toString(),
        suggesterName: "suggest",
      },
    });

    try {
      const suggestions = typeof data === "string" ? JSON.parse(data) : data;
      return Array.isArray(suggestions) ? suggestions : [];
    } catch (e) {
      return [];
    }
  }

  /**
   * Parses the raw API response into a validated SearchResponse.
   */
  private parseResponse(data: any, query: string): SearchResponse {
    const queryData = data.queryObjectData || {};
    const searchData = data.searchResults || {};

    const results = (searchData.documentResultList || []).map((item: any) => ({
      uuid: item.uuid || "",
      document_score: item.documentScore || 0.0,
      document_abstract: item.documentAbstract || null,
    }));

    const response = {
      total_results: searchData.totalSearchResults || 0,
      offset: queryData.offset || 0,
      page_size: queryData.pageSize || 20,
      results: results,
      query: query,
      expanded_query: searchData.expandedQuery || null,
    };

    return SearchResponseSchema.parse(response);
  }
}

// Export a singleton instance
export const searchService = new SearchService();
