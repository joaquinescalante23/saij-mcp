import { apiClient } from "./api-client.js";
import { FilterBuilder } from "./filter-builder.js";
import {
  SearchResponse,
  SearchResponseSchema,
  JurisprudenciaSearchParams,
  LegislacionSearchParams,
  DoctrinaSearchParams,
  DictamenesSearchParams,
  SearchParams,
} from "../types/saij.js";

/**
 * SearchService provides specialized methods for searching SAIJ documents.
 * It coordinates FilterBuilder and ApiClient.
 */
export class SearchService {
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
   * Generic search using a raw filter string.
   */
  async searchRaw(filterStr: string, params: SearchParams): Promise<SearchResponse> {
    const queryParams = {
      o: (params.offset || 0).toString(),
      p: (params.pageSize || 20).toString(),
      f: filterStr,
      r: params.query || "*:*",
      v: params.view || "colapsada",
    };

    const data = await apiClient.get<any>("/busqueda", {
      params: queryParams,
    });

    return this.parseResponse(data, params.query || "*:*");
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
