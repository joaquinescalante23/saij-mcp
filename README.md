# ⚖️ SAIJ MCP Server: Elite Legal Intelligence for LLMs

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MCP](https://img.shields.io/badge/MCP-Protocol-blue?style=flat-square)](https://modelcontextprotocol.io/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**SAIJ MCP** is a master-level implementation of the Model Context Protocol (MCP) for the **Sistema Argentino de Información Jurídica (SAIJ)**. It transforms any compatible LLM (like Claude) into a high-performance Argentine legal research assistant with native, structured access to over 330,000 legal documents.

---

## 🚀 Key Capabilities & "Elite" Features

This is not just a search tool; it's a deep-research legal engine:

*   **🔍 Unified Legal Search**: Granular filters for Jurisprudencia, Legislación, Doctrina, and Dictámenes. Access specialized data from CSJN, national, federal, and provincial courts.
*   **🔗 Legal Graph Navigation**: Discover the web of law. Automatically extract and navigate "Normativa Citada" and "Fallos Relacionados" to perform associative research.
*   **🪄 Magic Citation Resolution**: Tell the LLM "Look up Law 24.240" or "What does Art. 4 of the Civil Code say?". The server resolves text citations into documents or specific articles in one step.
*   **📄 Intelligent OCR Fallback**: Integrated `tesseract.js` automatically extracts text from scanned historical PDFs when standard parsing fails.
*   **✂️ Semantic Chunking**: Large codes (like the Civil & Commercial Code) are surgicaly split. Extract specific articles or sections to save context tokens and improve accuracy.
*   **⚡ Intelligent Caching**: High-speed local cache (24h TTL) makes repeated queries near-instant and respects SAIJ's infrastructure.
*   **🔮 Auto-suggest & News**: Access the hidden `/suggest` API for legal terms and the live `novedades` feed for real-time legal updates.

---

## 🛠️ Toolset for LLMs

| Tool | Purpose |
| :--- | :--- |
| `saij_search_jurisprudencia` | Advanced search for rulings and court decisions. |
| `saij_search_legislacion` | Search for laws, decrees, and regulations. |
| `saij_get_document` | Retrieve full text with OCR and smart cleaning. |
| `saij_get_related_documents` | Navigate the legal graph (citations, related cases). |
| `saij_get_document_section` | Extract specific articles or chapters from large laws. |
| `saij_resolve_citation` | Turn a text reference (e.g. "Ley 27.555") into a document. |
| `saij_suggest_terms` | Autocomplete suggestions for legal terminology. |
| `saij_get_novedades` | Retrieve the latest legal news and updates. |

---

## 💡 How this serves an LLM (Opportunities)

For an LLM, the **SAIJ MCP** server provides a "grounding" layer that moves beyond hallucination and into verifiable legal precision:

1.  **Verifiable Grounding**: Instead of guessing what a law says, the LLM retrieves the exact, current text from the official source.
2.  **Associative Reasoning**: An LLM can "crawl" the legal graph. It can find a fallo, then check all the laws cited in that fallo, and then find related fallos, building a complete legal argument autonomously.
3.  **Context Efficiency**: By using `get_document_section`, the LLM can analyze a specific 200-word article instead of ingesting a 1,000-page Code, allowing for longer, more complex reasoning chains.
4.  **Historical Depth**: Through OCR, the LLM can access and analyze jurisprudence from the early 20th century that was previously "invisible" due to being in image format.
5.  **Professional UX**: With `suggest_terms`, the LLM can help users refine their research by suggesting precise legal terms (e.g., suggesting "daños y perjuicios" when the user types "accidente").

---

## 📦 Installation & Setup

1.  **Clone & Install**:
    ```bash
    git clone https://github.com/your-repo/saij-mcp.git
    cd saij-mcp
    npm install
    npm run build
    ```

2.  **Configure Client** (e.g., Claude Desktop):
    Add to `claude_desktop_config.json`:
    ```json
    {
      "mcpServers": {
        "saij": {
          "command": "node",
          "args": ["/absolute/path/to/saij-mcp/build/index.js"]
        }
      }
    }
    ```

---

## ✅ Validation

This project includes a comprehensive test suite (Jest + ESM) covering 100% of core logic. Run tests with:
```bash
npm test
```

---

## ⚖️ Disclaimer

Reverse-engineered from public data. Not affiliated with the Argentine Ministry of Justice. Use at your own discretion.
