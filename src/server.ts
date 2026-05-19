import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { zodToJsonSchema } from "zod-to-json-schema";
import { z } from "zod";
import { searchService } from "./services/search-service.js";
import { documentService } from "./services/document-service.js";
import { graphService } from "./services/graph-service.js";
import {
  JurisprudenciaSearchParamsSchema,
  LegislacionSearchParamsSchema,
  DoctrinaSearchParamsSchema,
  DictamenesSearchParamsSchema,
  SearchParamsSchema,
} from "./types/saij.js";

const GetDocumentSchema = z.object({
  guid: z.string().describe("GUID del documento (ej: '12345678-90ab-cdef-1234-567890abcdef')"),
});

const GetDocumentSectionSchema = z.object({
  guid: z.string().describe("GUID del documento"),
  article_number: z.string().optional().describe("Número de artículo específico (ej: '4')"),
  section_title: z.string().optional().describe("Título de la sección o palabra clave para búsqueda semántica"),
});

const ResolveCitationSchema = z.object({
  citation_text: z.string().describe("Texto de la cita jurídica (ej: 'Ley 24.240', 'Código Civil')"),
});

const SuggestTermsSchema = z.object({
  term: z.string().describe("Término o palabra clave para autocompletar"),
  limit: z.number().optional().default(10).describe("Cantidad máxima de sugerencias"),
});

const GetNovedadesSchema = z.object({
  limit: z.number().optional().default(10).describe("Cantidad de novedades a recuperar"),
});

interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: ReturnType<typeof zodToJsonSchema>;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

export class SaijMcpServer {
  private server: Server;
  private tools: Map<string, ToolDefinition>;

  constructor() {
    this.server = new Server(
      {
        name: "saij-mcp",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.tools = new Map();
    this.registerTools();
    this.setupHandlers();
  }

  private registerTool(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  private registerTools(): void {
    this.registerTool({
      name: "saij_search_jurisprudencia",
      description: "Busca fallos y sentencias de jurisprudencia en el SAIJ.",
      inputSchema: zodToJsonSchema(JurisprudenciaSearchParamsSchema),
      handler: async (args) => {
        const params = JurisprudenciaSearchParamsSchema.parse(args);
        return searchService.searchJurisprudencia(params);
      },
    });

    this.registerTool({
      name: "saij_search_legislacion",
      description: "Busca leyes, decretos y otras normas legislativas en el SAIJ.",
      inputSchema: zodToJsonSchema(LegislacionSearchParamsSchema),
      handler: async (args) => {
        const params = LegislacionSearchParamsSchema.parse(args);
        return searchService.searchLegislacion(params);
      },
    });

    this.registerTool({
      name: "saij_search_doctrina",
      description: "Busca artículos de doctrina jurídica en el SAIJ.",
      inputSchema: zodToJsonSchema(DoctrinaSearchParamsSchema),
      handler: async (args) => {
        const params = DoctrinaSearchParamsSchema.parse(args);
        return searchService.searchDoctrina(params);
      },
    });

    this.registerTool({
      name: "saij_search_dictamenes",
      description: "Busca dictámenes de organismos públicos (PTN, MPF, etc.) en el SAIJ.",
      inputSchema: zodToJsonSchema(DictamenesSearchParamsSchema),
      handler: async (args) => {
        const params = DictamenesSearchParamsSchema.parse(args);
        return searchService.searchDictamenes(params);
      },
    });

    this.registerTool({
      name: "saij_search_biblioteca",
      description: "Busca en la Biblioteca Digital del SAIJ (patrimonio histórico, antecedentes, etc.).",
      inputSchema: zodToJsonSchema(SearchParamsSchema),
      handler: async (args) => {
        const params = SearchParamsSchema.parse(args);
        return searchService.searchBiblioteca(params);
      },
    });

    this.registerTool({
      name: "saij_get_document",
      description: "Obtiene el texto completo y los metadatos de un documento específico por su GUID.",
      inputSchema: zodToJsonSchema(GetDocumentSchema),
      handler: async (args) => {
        const { guid } = GetDocumentSchema.parse(args);
        return documentService.getFullDocument(guid);
      },
    });

    this.registerTool({
      name: "saij_get_related_documents",
      description: "Obtiene documentos relacionados (normativa citada, fallos relacionados, etc.) para un documento dado.",
      inputSchema: zodToJsonSchema(GetDocumentSchema),
      handler: async (args) => {
        const { guid } = GetDocumentSchema.parse(args);
        return graphService.getRelatedDocuments(guid);
      },
    });

    this.registerTool({
      name: "saij_get_document_section",
      description: "Extrae una sección o artículo específico de un documento extenso para ahorrar tokens.",
      inputSchema: zodToJsonSchema(GetDocumentSectionSchema),
      handler: async (args) => {
        const { guid, article_number, section_title } = GetDocumentSectionSchema.parse(args);
        return documentService.getDocumentSection(guid, {
          articleNumber: article_number,
          sectionTitle: section_title,
        });
      },
    });

    this.registerTool({
      name: "saij_resolve_citation",
      description: "Resuelve una cita jurídica en texto libre y devuelve el documento o artículo correspondiente.",
      inputSchema: zodToJsonSchema(ResolveCitationSchema),
      handler: async (args) => {
        const { citation_text } = ResolveCitationSchema.parse(args);
        return searchService.resolveCitation(citation_text);
      },
    });

    this.registerTool({
      name: "saij_suggest_terms",
      description: "Proporciona sugerencias de autocompletado para términos o temas jurídicos.",
      inputSchema: zodToJsonSchema(SuggestTermsSchema),
      handler: async (args) => {
        const { term, limit } = SuggestTermsSchema.parse(args);
        return searchService.suggestTerms(term, limit);
      },
    });

    this.registerTool({
      name: "saij_get_novedades",
      description: "Recupera las últimas novedades jurídicas publicadas en el SAIJ.",
      inputSchema: zodToJsonSchema(GetNovedadesSchema),
      handler: async (args) => {
        const { limit } = GetNovedadesSchema.parse(args);
        return searchService.getNovedades(limit);
      },
    });
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: Array.from(this.tools.values()).map(({ name, description, inputSchema }) => ({
          name,
          description,
          inputSchema,
        })),
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      const tool = this.tools.get(name);
      if (!tool) {
        return this.toolError(`Tool not found: ${name}`);
      }

      try {
        const result = await tool.handler(args || {});
        return this.toolResponse(result);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return this.toolError(`Invalid arguments for ${name}: ${error.errors.map(e => e.message).join(", ")}`);
        }
        return this.toolError(error instanceof Error ? error.message : String(error));
      }
    });
  }

  private toolResponse(data: unknown) {
    return {
      content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    };
  }

  private toolError(message: string) {
    return {
      content: [{ type: "text" as const, text: message }],
      isError: true,
    };
  }

  public get instance(): Server {
    return this.server;
  }
}
