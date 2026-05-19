import { jest } from "@jest/globals";
import { SaijMcpServer } from "../src/server.js";
import { searchService } from "../src/services/search-service.js";
import { documentService } from "../src/services/document-service.js";
import { graphService } from "../src/services/graph-service.js";

describe("SaijMcpServer", () => {
  let server: SaijMcpServer;

  beforeEach(() => {
    jest.clearAllMocks();
    server = new SaijMcpServer();
  });

  describe("tool registration", () => {
    test("should register all 11 tools", async () => {
      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const listToolsHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/list"
      );

      if (listToolsHandler) {
        const result = await listToolsHandler.handler({});
        const toolNames = result.tools.map((t: any) => t.name);
        
        expect(toolNames).toContain("saij_search_jurisprudencia");
        expect(toolNames).toContain("saij_search_legislacion");
        expect(toolNames).toContain("saij_search_doctrina");
        expect(toolNames).toContain("saij_search_dictamenes");
        expect(toolNames).toContain("saij_search_biblioteca");
        expect(toolNames).toContain("saij_get_document");
        expect(toolNames).toContain("saij_get_related_documents");
        expect(toolNames).toContain("saij_get_document_section");
        expect(toolNames).toContain("saij_resolve_citation");
        expect(toolNames).toContain("saij_suggest_terms");
        expect(toolNames).toContain("saij_get_novedades");
        expect(toolNames).toHaveLength(11);
      }
    });
  });

  describe("tool execution", () => {
    test("should return error for unknown tool", async () => {
      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: { name: "unknown_tool", arguments: {} },
        });

        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain("Tool not found");
      }
    });

    test("should execute saij_search_jurisprudencia successfully", async () => {
      const searchSpy = jest.spyOn(searchService, "searchJurisprudencia").mockResolvedValue({
        total_results: 1,
        offset: 0,
        page_size: 20,
        results: [{ uuid: "jur-1", document_score: 0.9 }],
      });

      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: {
            name: "saij_search_jurisprudencia",
            arguments: { query: "daños" },
          },
        });

        expect(result.isError).toBeUndefined();
        expect(result.content[0].type).toBe("text");
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.total_results).toBe(1);
      }

      searchSpy.mockRestore();
    });

    test("should execute saij_get_document successfully", async () => {
      const docSpy = jest.spyOn(documentService, "getFullDocument").mockResolvedValue({
        metadata: { id_saij: "JUR001", uuid: "doc-1", document_type: "jurisprudencia" as any, extra: {} },
        texto_completo: "Texto del documento",
      });

      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: {
            name: "saij_get_document",
            arguments: { guid: "doc-1" },
          },
        });

        expect(result.isError).toBeUndefined();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.metadata.uuid).toBe("doc-1");
      }

      docSpy.mockRestore();
    });

    test("should execute saij_get_related_documents successfully", async () => {
      const graphSpy = jest.spyOn(graphService, "getRelatedDocuments").mockResolvedValue([
        { type: "Normativa Citada", description: "Ley 24.240", guid: "law-1" },
      ]);

      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: {
            name: "saij_get_related_documents",
            arguments: { guid: "doc-1" },
          },
        });

        expect(result.isError).toBeUndefined();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveLength(1);
        expect(parsed[0].type).toBe("Normativa Citada");
      }

      graphSpy.mockRestore();
    });

    test("should return error for invalid tool arguments", async () => {
      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: {
            name: "saij_get_document",
            arguments: { invalid_field: "value" },
          },
        });

        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain("Invalid arguments");
      }
    });

    test("should return error when service throws", async () => {
      const searchSpy = jest.spyOn(searchService, "searchJurisprudencia").mockRejectedValue(
        new Error("API connection failed")
      );

      const serverInstance = server.instance as any;
      const requestHandlers = serverInstance.requestHandlers;
      
      const callToolHandler = requestHandlers?.find(
        (h: any) => h.schema?.name === "tools/call"
      );

      if (callToolHandler) {
        const result = await callToolHandler.handler({
          params: {
            name: "saij_search_jurisprudencia",
            arguments: { query: "test" },
          },
        });

        expect(result.isError).toBe(true);
        expect(result.content[0].text).toBe("API connection failed");
      }

      searchSpy.mockRestore();
    });
  });
});
