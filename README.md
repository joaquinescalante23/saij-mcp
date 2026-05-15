# SAIJ MCP Server

Native TypeScript MCP (Model Context Protocol) server for the Sistema Argentino de Informacion Juridica (SAIJ).

This server allows LLMs to search and retrieve Argentine legal documents, including Jurisprudence, Legislation, Doctrina, and Dictamenes, directly from the official SAIJ repository.

## Features

- **Comprehensive Search**: Specialized tools for Jurisprudence, Legislation, Doctrina, and Dictamenes with full support for official filters (Jurisdiction, Materia, Tribunal, Norm Type, etc.).
- **Intelligent Text Extraction**:
    - **Jurisprudence**: Downloads and parses PDF files when text is not directly available in the API.
    - **Legislation**: Automatically concatenates articles and preambles to provide the full text of laws, codes, and constitutions.
    - **Sumarios**: Cleans and formats summary text.
- **Rich Metadata**: Provides tribunal information, dates, case names (carátulas), and more.
- **Rate Limiting**: Built-in protection to respect SAIJ's servers.

## Tools

1. `saij_search_jurisprudencia`: Search for court rulings and summaries.
2. `saij_search_legislacion`: Search for laws, decrees, and other legal norms.
3. `saij_search_doctrina`: Search for legal articles and essays.
4. `saij_search_dictamenes`: Search for official legal opinions (PTN, MPF, etc.).
5. `saij_get_document`: Retrieve the full text and metadata of a specific document by its GUID or URL.

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)

### Setup

```bash
git clone <repository-url>
cd saij-mcp
npm install
npm run build
```

## Usage

To use this server with an MCP client (like Claude Desktop), add it to your configuration:

```json
{
  "mcpServers": {
    "saij": {
      "command": "node",
      "args": ["/path/to/saij-mcp/build/index.js"]
    }
  }
}
```

## Development

```bash
# Run in development mode
npm run dev

# Build the project
npm run build

# Run tests
npm test
```

## License

MIT
