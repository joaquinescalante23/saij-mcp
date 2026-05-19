# SAIJ MCP Server

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-Protocol-blue?style=flat-square)](https://modelcontextprotocol.io/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Leer en espanol](README.es.md)

MCP server for the Sistema Argentino de Informacion Juridica (SAIJ). Provides LLMs with structured access to 330,000+ legal documents through the Model Context Protocol.

## Features

- **Search**: Jurisprudencia, Legislacion, Doctrina, Dictamenes, and Biblioteca Digital with granular filters (jurisdiction, court, subject matter, date ranges, document type)
- **Document retrieval**: Full text extraction from API responses and PDFs, with OCR fallback via tesseract.js for scanned documents
- **Legal graph navigation**: Extracts cited legislation, related cases, and related doctrine from document metadata
- **Citation resolution**: Converts free-text legal references (e.g., "Ley 24.240", "Codigo Civil") into resolved documents
- **Section extraction**: Retrieves specific articles or sections from large legal codes to minimize context usage
- **Intelligent caching**: 24h TTL for static content, 60s TTL for dynamic feeds (novedades). Configurable via environment variables
- **Rate limiting**: Configurable request throttling to respect SAIJ infrastructure
- **Retry with backoff**: Exponential backoff on transient failures, with circuit-breaking on 4xx errors
- **Type safety**: Zod schemas for input validation and response parsing at every boundary

## Tools

| Tool | Description |
| :--- | :--- |
| `saij_search_jurisprudencia` | Search court decisions with filters for jurisdiction, tribunal, subject matter, date range |
| `saij_search_legislacion` | Search laws, decrees, and regulations with filters for norm type, jurisdiction, validity status |
| `saij_search_doctrina` | Search legal doctrine articles by subject, author, date range |
| `saij_search_dictamenes` | Search official opinions from PTN, MPF, INADI, AAIP |
| `saij_search_biblioteca` | Search the SAIJ digital library (historical records, background material) |
| `saij_get_document` | Retrieve full text and metadata for a document by GUID. Handles PDF parsing and OCR |
| `saij_get_related_documents` | Get cited legislation, related cases, and related doctrine for a given document |
| `saij_get_document_section` | Extract a specific article or section from a large document |
| `saij_resolve_citation` | Resolve a free-text legal citation to a document or search results |
| `saij_suggest_terms` | Get autocomplete suggestions for legal terminology |
| `saij_get_novedades` | Get latest legal news and updates (60s cache TTL) |

## Architecture

```
index.ts ──► SaijMcpServer ──► Tool Registry (11 tools)
                                      │
              ┌───────────────────────┼───────────────────────┐
              ▼                       ▼                       ▼
        searchService          documentService           graphService
              │                       │                       │
              └───────────────────────┼───────────────────────┘
                                      ▼
                                apiClient
                          (cache + retry + rate limit)
                                      ▼
                              SAIJ REST API
```

**Service responsibilities:**

- `api-client.ts` — HTTP client with rate limiting, retry with exponential backoff, and transparent caching
- `cache-service.ts` — NodeCache wrapper with configurable TTL (default 24h, per-call override supported)
- `document-service.ts` — Document fetching, metadata parsing, text extraction (JSON, PDF, OCR), section extraction
- `filter-builder.ts` — Builds pipe-separated filter strings for the SAIJ search API; includes 40+ preset filters
- `graph-service.ts` — Extracts document relationships from metadata (cited norms, related cases, doctrine)
- `search-service.ts` — Search coordination, citation resolution, term suggestions, response parsing
- `types/saij.ts` — Zod schemas, TypeScript enums, search parameter types

## Installation

```bash
git clone https://github.com/tu-usuario/saij-mcp.git
cd saij-mcp
npm install
npm run build
```

## Configuration

Add to your MCP client configuration (e.g., `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "saij": {
      "command": "node",
      "args": ["/ruta/absoluta/a/saij-mcp/build/index.js"]
    }
  }
}
```

### Environment Variables

All configuration can be overridden via environment variables:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `SAIJ_BASE_URL` | `https://www.saij.gob.ar` | SAIJ API base URL |
| `SAIJ_TIMEOUT` | `60000` | HTTP request timeout (ms) |
| `SAIJ_RATE_LIMIT` | `10` | Maximum requests per second |
| `SAIJ_CACHE_TTL` | `86400` | Default cache TTL (seconds) |
| `SAIJ_OCR_MIN_TEXT` | `100` | Minimum text length before triggering OCR |
| `SAIJ_OCR_MIN_RESULT` | `50` | Minimum OCR result length to accept |
| `SAIJ_MAX_RETRIES` | `3` | Maximum retry attempts on transient failures |
| `SAIJ_USER_AGENT` | *(Chrome UA)* | User-Agent header for API requests |

## Testing

```bash
npm test
```

Test suite covers:

- Cache service (CRUD operations)
- Filter builder (jurisprudencia, legislacion, doctrina, dictamenes, date ranges, preset consistency)
- Graph service (relationship extraction, empty state handling)
- Document service (metadata parsing for all document types, text extraction, section retrieval, fuero inference, single-fetch verification)
- Search service (all search methods, term suggestions, citation resolution, response parsing, novedades cache TTL)
- API client (caching behavior, cache key generation, POST non-caching)
- Server (tool registration completeness, tool execution, error handling, Zod validation errors)

## Project Structure

```
src/
  index.ts              — Entry point, stdio transport
  server.ts             — MCP server with tool registry pattern
  config.ts             — Configuration with environment variable support
  services/
    api-client.ts       — HTTP client with retry, rate limit, caching
    cache-service.ts    — NodeCache wrapper with per-call TTL
    document-service.ts — Document extraction and OCR
    filter-builder.ts   — SAIJ filter string construction
    graph-service.ts    — Legal relationship extraction
    search-service.ts   — Search coordination and citation resolution
  types/
    saij.ts             — Zod schemas and TypeScript enums
tests/
  api-client.test.ts
  cache-service.test.ts
  citation-resolver.test.ts
  document-service.test.ts
  filter-builder.test.ts
  graph-service.test.ts
  search-service.test.ts
  server.test.ts
```

## Disclaimer

Reverse-engineered from public data. Not affiliated with the Ministerio de Justicia de la Nacion. Use at your own discretion.
