# Contributing to SAIJ MCP

[Leer en espanol](CONTRIBUTING.es.md)

## How to Contribute

1. **Report bugs**: Open an issue with a description and steps to reproduce.
2. **Suggest features**: Open an issue describing the proposed functionality and its use case.
3. **Submit pull requests**:
   - Fork the repository and create a feature branch: `git checkout -b feat/description`.
   - Make changes following the project's coding standards.
   - Add tests for new functionality.
   - Run the test suite: `npm test`.
   - Submit a PR with a description of the changes.

## Development Setup

```bash
npm install
npm run build
npm test
```

## Project Structure

- `src/services/` — Core logic: API client, caching, document extraction, search coordination, graph navigation, filter construction
- `src/types/` — Zod schemas, TypeScript enums, and search parameter types
- `src/server.ts` — MCP server with tool registry
- `src/config.ts` — Configuration with environment variable support
- `tests/` — Jest test suite (52 tests across 8 files)

## Architecture

The server uses a layered architecture:

```
Server (tool registry) → Services → ApiClient (cache + retry + rate limit) → SAIJ API
```

Each service has a single responsibility. The `apiClient` handles caching transparently, so downstream services do not need to manage cache state.

## Testing

- Tests use Jest with ESM support (`ts-jest`).
- Mock external dependencies with `jest.spyOn()` on singleton exports.
- All new functionality must include tests.
- Run `npm test` before submitting a PR.

## Legal Disclaimer

This project is a community-built reverse engineering tool. Use it responsibly and in accordance with SAIJ's terms of service.
