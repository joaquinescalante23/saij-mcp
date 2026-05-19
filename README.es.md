# Servidor SAIJ MCP

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-Protocol-blue?style=flat-square)](https://modelcontextprotocol.io/)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-green?style=flat-square)](LICENSE)

[Read in English](README.md)

Servidor MCP para el Sistema Argentino de Informacion Juridica (SAIJ). Proporciona a los LLMs acceso estructurado a mas de 330.000 documentos juridicos a traves del Model Context Protocol.

## Caracteristicas

- **Busqueda**: Jurisprudencia, Legislacion, Doctrina, Dictamenes y Biblioteca Digital con filtros granulares (jurisdiccion, tribunal, materia, rango de fechas, tipo de documento)
- **Recuperacion de documentos**: Extraccion de texto completo desde respuestas de la API y PDFs, con fallback OCR via tesseract.js para documentos escaneados
- **Navegacion del grafo legal**: Extrae normativa citada, fallos relacionados y doctrina relacionada desde los metadatos de cada documento
- **Resolucion de citas**: Convierte referencias juridicas en texto libre (ej. "Ley 24.240", "Codigo Civil") en documentos resueltos
- **Extraccion de secciones**: Obtiene articulos o secciones especificas de codigos extensos para minimizar uso de contexto
- **Caché inteligente**: TTL de 24h para contenido estatico, 60s para feeds dinamicos (novedades). Configurable via variables de entorno
- **Rate limiting**: Throttling configurable para respetar la infraestructura de SAIJ
- **Reintentos con backoff**: Backoff exponencial en fallos transitorios, con corte en errores 4xx
- **Tipado seguro**: Esquemas Zod para validacion de entrada y parsing de respuestas en cada limite

## Herramientas

| Herramienta | Descripcion |
| :--- | :--- |
| `saij_search_jurisprudencia` | Busqueda de fallos con filtros de jurisdiccion, tribunal, materia, rango de fechas |
| `saij_search_legislacion` | Busqueda de leyes, decretos y reglamentaciones con filtros de tipo de norma, jurisdiccion, estado de vigencia |
| `saij_search_doctrina` | Busqueda de articulos de doctrina por materia, autor, rango de fechas |
| `saij_search_dictamenes` | Busqueda de dictamenes de PTN, MPF, INADI, AAIP |
| `saij_search_biblioteca` | Busqueda en la Biblioteca Digital del SAIJ (patrimonio historico, antecedentes) |
| `saij_get_document` | Texto completo y metadatos de un documento por GUID. Incluye parsing de PDF y OCR |
| `saij_get_related_documents` | Normativa citada, fallos relacionados y doctrina relacionada para un documento dado |
| `saij_get_document_section` | Extraccion de un articulo o seccion especifica de un documento extenso |
| `saij_resolve_citation` | Resuelve una cita juridica en texto libre a un documento o resultados de busqueda |
| `saij_suggest_terms` | Sugerencias de autocompletado para terminologia juridica |
| `saij_get_novedades` | Ultimas novedades juridicas (TTL de cache 60s) |

## Arquitectura

```
index.ts ──► SaijMcpServer ──► Tool Registry (11 herramientas)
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
                              API REST de SAIJ
```

**Responsabilidades por servicio:**

- `api-client.ts` — Cliente HTTP con rate limiting, reintentos con backoff exponencial y cache transparente
- `cache-service.ts` — Wrapper de NodeCache con TTL configurable (24h por defecto, override por llamada)
- `document-service.ts` — Obtencion de documentos, parsing de metadatos, extraccion de texto (JSON, PDF, OCR), extraccion de secciones
- `filter-builder.ts` — Construye filtros separados por pipe para la API de busqueda de SAIJ; incluye 40+ filtros predefinidos
- `graph-service.ts` — Extrae relaciones entre documentos desde metadatos (normativa citada, fallos relacionados, doctrina)
- `search-service.ts` — Coordinacion de busquedas, resolucion de citas, sugerencias de terminos, parsing de respuestas
- `types/saij.ts` — Esquemas Zod, enums de TypeScript, tipos de parametros de busqueda

## Instalacion

```bash
git clone https://github.com/tu-usuario/saij-mcp.git
cd saij-mcp
npm install
npm run build
```

## Configuracion

Agregar a la configuracion del cliente MCP (ej. `claude_desktop_config.json`):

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

### Variables de Entorno

Toda la configuracion puede sobrescribirse via variables de entorno:

| Variable | Por defecto | Descripcion |
| :--- | :--- | :--- |
| `SAIJ_BASE_URL` | `https://www.saij.gob.ar` | URL base de la API de SAIJ |
| `SAIJ_TIMEOUT` | `60000` | Timeout de peticiones HTTP (ms) |
| `SAIJ_RATE_LIMIT` | `10` | Peticiones maximas por segundo |
| `SAIJ_CACHE_TTL` | `86400` | TTL por defecto de la cache (segundos) |
| `SAIJ_OCR_MIN_TEXT` | `100` | Longitud minima de texto antes de activar OCR |
| `SAIJ_OCR_MIN_RESULT` | `50` | Longitud minima del resultado OCR para aceptarlo |
| `SAIJ_MAX_RETRIES` | `3` | Maximo numero de reintentos en fallos transitorios |
| `SAIJ_USER_AGENT` | *(Chrome UA)* | Header User-Agent para peticiones a la API |

## Testing

```bash
npm test
```

La suite de pruebas cubre:

- Cache service (operaciones CRUD)
- Filter builder (jurisprudencia, legislacion, doctrina, dictamenes, rangos de fecha, consistencia de presets)
- Graph service (extraccion de relaciones, manejo de estado vacio)
- Document service (parsing de metadatos para todos los tipos de documento, extraccion de texto, secciones, inferencia de fuero, verificacion de llamada unica)
- Search service (todos los metodos de busqueda, sugerencias de terminos, resolucion de citas, parsing de respuestas, TTL de cache de novedades)
- API client (comportamiento de cache, generacion de claves de cache, no-cache en POST)
- Server (registro completo de herramientas, ejecucion, manejo de errores, errores de validacion Zod)

## Estructura del Proyecto

```
src/
  index.ts              — Punto de entrada, transporte stdio
  server.ts             — Servidor MCP con patron de tool registry
  config.ts             — Configuracion con soporte de variables de entorno
  services/
    api-client.ts       — Cliente HTTP con retry, rate limit, cache
    cache-service.ts    — Wrapper de NodeCache con TTL por llamada
    document-service.ts — Extraccion de documentos y OCR
    filter-builder.ts   — Construccion de filtros para SAIJ
    graph-service.ts    — Extraccion de relaciones legales
    search-service.ts   — Coordinacion de busquedas y resolucion de citas
  types/
    saij.ts             — Esquemas Zod y enums de TypeScript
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

## Descargo de Responsabilidad

Ingenieria inversa a partir de datos publicos. No afiliado al Ministerio de Justicia de la Nacion. Uselo bajo su propia discrecion.
