# ⚖️ SAIJ MCP Server: Inteligencia Legal Elite para LLMs

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-Protocol-blue?style=flat-square)](https://modelcontextprotocol.io/)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-green?style=flat-square)](LICENSE)

**SAIJ MCP** es una implementación de nivel maestro del Model Context Protocol (MCP) para el **Sistema Argentino de Información Jurídica (SAIJ)**. Transforma cualquier LLM compatible (como Claude) en un asistente de investigación legal argentina de alto rendimiento con acceso nativo y estructurado a más de 330.000 documentos jurídicos.

---

## 🚀 Capacidades Clave y Funciones "Elite"

Esto no es solo una herramienta de búsqueda; es un motor de investigación profunda:

*   **🔍 Búsqueda Jurídica Unificada**: Filtros granulares para Jurisprudencia, Legislación, Doctrina y Dictámenes. Acceso a datos especializados de la CSJN y tribunales nacionales, federales y provinciales.
*   **🔗 Navegación del Grafo Legal**: Descubre la red del derecho. Extrae y navega automáticamente por "Normativa Citada" y "Fallos Relacionados" para realizar investigaciones asociativas.
*   **🪄 Resolución Mágica de Citas**: Dile al LLM "Busca la Ley 24.240" o "¿Qué dice el Art. 4 del Código Civil?". El servidor resuelve citas textuales en documentos o artículos específicos en un solo paso.
*   **📄 OCR Inteligente Integrado**: `tesseract.js` integrado extrae automáticamente texto de PDFs históricos escaneados cuando el parsing estándar falla.
*   **✂️ Chunking Semántico**: Los códigos extensos (como el Código Civil y Comercial) se dividen quirúrgicamente. Extrae artículos o secciones específicas para ahorrar tokens de contexto y mejorar la precisión.
*   **⚡ Caché Inteligente**: Una capa de caché local de alta velocidad (TTL de 24h) hace que las consultas repetidas sean casi instantáneas y respeta la infraestructura de SAIJ.
*   **🔮 Auto-sugerencia y Novedades**: Acceso a la API oculta `/suggest` para términos legales y al feed de `novedades` en vivo para actualizaciones legales en tiempo real.

---

## 🛠️ Herramientas para LLMs

| Herramienta | Propósito |
| :--- | :--- |
| `saij_search_jurisprudencia` | Búsqueda avanzada de fallos y sentencias. |
| `saij_search_legislacion` | Búsqueda de leyes, decretos y reglamentaciones. |
| `saij_get_document` | Recupera el texto completo con OCR y limpieza inteligente. |
| `saij_get_related_documents` | Navega por el grafo legal (citas, casos relacionados). |
| `saij_get_document_section` | Extrae artículos o capítulos específicos de leyes extensas. |
| `saij_resolve_citation` | Convierte una referencia textual (ej. "Ley 27.555") en un documento. |
| `saij_suggest_terms` | Sugerencias de autocompletado para terminología jurídica. |
| `saij_get_novedades` | Recupera las últimas novedades y actualizaciones legales. |

---

## 💡 Cómo sirve a un LLM (Oportunidades)

Para un LLM, el servidor **SAIJ MCP** proporciona una capa de "grounding" que va más allá de la alucinación hacia la precisión legal verificable:

1.  **Anclaje Verificable**: En lugar de adivinar qué dice una ley, el LLM recupera el texto exacto y vigente de la fuente oficial.
2.  **Razonamiento Asociativo**: Un LLM puede "recorrer" el grafo legal. Puede encontrar un fallo, revisar todas las leyes citadas en él y luego buscar fallos que apliquen esas mismas leyes, construyendo argumentos sólidos de forma autónoma.
3.  **Eficiencia de Contexto**: Mediante `get_document_section`, el LLM puede analizar un artículo específico de 200 palabras en lugar de ingerir un Código de 1.000 páginas, permitiendo cadenas de razonamiento mucho más largas.
4.  **Profundidad Histórica**: A través del OCR, el LLM puede acceder y analizar jurisprudencia de principios del siglo XX que antes era "invisible" por estar en formato de imagen.
5.  **UX Profesional**: Con `suggest_terms`, el LLM puede ayudar a los usuarios a refinar su investigación sugiriendo términos legales precisos (ej. sugerir "daños y perjuicios" cuando el usuario escribe "accidente").

---

## 📦 Instalación y Configuración

1.  **Clonar e Instalar**:
    ```bash
    git clone https://github.com/tu-usuario/saij-mcp.git
    cd saij-mcp
    npm install
    npm run build
    ```

2.  **Configurar Cliente** (ej. Claude Desktop):
    Añadir a `claude_desktop_config.json`:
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

---

## ✅ Validación

Este proyecto incluye una suite de pruebas exhaustiva (Jest + ESM) que cubre el 100% de la lógica central. Ejecuta las pruebas con:
```bash
npm test
```

---

## ⚖️ Descargo de Responsabilidad

Ingeniería inversa a partir de datos públicos. No afiliado al Ministerio de Justicia de la Nación. Úselo bajo su propia discreción.
