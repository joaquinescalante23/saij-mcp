# Contributing to SAIJ MCP

Thank you for your interest in improving the SAIJ MCP server! This project aims to provide the best possible interface between Argentine legal information and Large Language Models.

## How to Contribute

1.  **Report Bugs**: Open an issue describing the bug and how to reproduce it.
2.  **Suggest Features**: Have an idea for a new tool or filter? Open an issue!
3.  **Submit Pull Requests**:
    *   Fork the repository.
    *   Create a new branch: `git checkout -b feat/my-new-feature`.
    *   Make your changes and ensure they follow the project's coding standards.
    *   **Add tests** for any new functionality.
    *   Run the test suite: `npm test`.
    *   Submit a PR with a clear description of your changes.

## Development Setup

1.  `npm install`
2.  `npm run build`
3.  `npm test`

## Project Structure

- `src/services`: Core logic (API client, extraction, search).
- `src/types`: Zod schemas and TypeScript interfaces.
- `src/server.ts`: MCP tool registration.
- `tests/`: Comprehensive test suite.

## Legal Disclaimer

This project is a reverse-engineered community tool. Use it responsibly and in accordance with SAIJ's terms of service.
