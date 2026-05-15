import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { zodToJsonSchema } from "zod-to-json-schema";
import { z } from "zod";
import { searchService } from "./services/search-service.js";
import { documentService } from "./services/document-service.js";
import { JurisprudenciaSearchParamsSchema, LegislacionSearchParamsSchema, DoctrinaSearchParamsSchema, DictamenesSearchParamsSchema, } from "./types/saij.js";
const GetDocumentSchema = z.object({
    guid: z.string().describe("GUID del documento (ej: '12345678-90ab-cdef-1234-567890abcdef')"),
});
export class SaijMcpServer {
    server;
    constructor() {
        this.server = new Server({
            name: "saij-mcp",
            version: "1.0.0",
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupHandlers();
    }
    setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: "saij_search_jurisprudencia",
                        description: "Busca fallos y sentencias de jurisprudencia en el SAIJ.",
                        inputSchema: zodToJsonSchema(JurisprudenciaSearchParamsSchema),
                    },
                    {
                        name: "saij_search_legislacion",
                        description: "Busca leyes, decretos y otras normas legislativas en el SAIJ.",
                        inputSchema: zodToJsonSchema(LegislacionSearchParamsSchema),
                    },
                    {
                        name: "saij_search_doctrina",
                        description: "Busca artículos de doctrina jurídica en el SAIJ.",
                        inputSchema: zodToJsonSchema(DoctrinaSearchParamsSchema),
                    },
                    {
                        name: "saij_search_dictamenes",
                        description: "Busca dictámenes de organismos públicos (PTN, MPF, etc.) en el SAIJ.",
                        inputSchema: zodToJsonSchema(DictamenesSearchParamsSchema),
                    },
                    {
                        name: "saij_get_document",
                        description: "Obtiene el texto completo y los metadatos de un documento específico por su GUID.",
                        inputSchema: zodToJsonSchema(GetDocumentSchema),
                    },
                ],
            };
        });
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case "saij_search_jurisprudencia": {
                        const params = JurisprudenciaSearchParamsSchema.parse(args);
                        const results = await searchService.searchJurisprudencia(params);
                        return {
                            content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                        };
                    }
                    case "saij_search_legislacion": {
                        const params = LegislacionSearchParamsSchema.parse(args);
                        const results = await searchService.searchLegislacion(params);
                        return {
                            content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                        };
                    }
                    case "saij_search_doctrina": {
                        const params = DoctrinaSearchParamsSchema.parse(args);
                        const results = await searchService.searchDoctrina(params);
                        return {
                            content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                        };
                    }
                    case "saij_search_dictamenes": {
                        const params = DictamenesSearchParamsSchema.parse(args);
                        const results = await searchService.searchDictamenes(params);
                        return {
                            content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                        };
                    }
                    case "saij_get_document": {
                        const { guid } = GetDocumentSchema.parse(args);
                        const document = await documentService.getFullDocument(guid);
                        return {
                            content: [{ type: "text", text: JSON.stringify(document, null, 2) }],
                        };
                    }
                    default:
                        throw new Error(`Tool not found: ${name}`);
                }
            }
            catch (error) {
                if (error instanceof z.ZodError) {
                    throw new Error(`Invalid arguments for ${name}: ${error.errors.map(e => e.message).join(", ")}`);
                }
                throw error;
            }
        });
    }
    get instance() {
        return this.server;
    }
}
