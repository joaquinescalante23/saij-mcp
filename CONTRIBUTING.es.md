# Contribuir a SAIJ MCP

[Read in English](CONTRIBUTING.md)

## Como Contribuir

1. **Reportar errores**: Abra un issue con una descripcion y pasos para reproducir.
2. **Sugerir funcionalidades**: Abra un issue describiendo la funcionalidad propuesta y su caso de uso.
3. **Enviar pull requests**:
   - Haga un fork del repositorio y cree una rama: `git checkout -b feat/descripcion`.
   - Realice los cambios siguiendo los estandares de codificacion del proyecto.
   - Agregue tests para toda funcionalidad nueva.
   - Ejecute la suite de pruebas: `npm test`.
   - Envie un PR con una descripcion de los cambios.

## Configuracion de Desarrollo

```bash
npm install
npm run build
npm test
```

## Estructura del Proyecto

- `src/services/` — Logica central: cliente API, cache, extraccion de documentos, coordinacion de busquedas, navegacion del grafo, construccion de filtros
- `src/types/` — Esquemas Zod, enums de TypeScript y tipos de parametros de busqueda
- `src/server.ts` — Servidor MCP con tool registry
- `src/config.ts` — Configuracion con soporte de variables de entorno
- `tests/` — Suite de pruebas Jest (52 tests en 8 archivos)

## Arquitectura

El servidor utiliza una arquitectura en capas:

```
Servidor (tool registry) → Servicios → ApiClient (cache + retry + rate limit) → API de SAIJ
```

Cada servicio tiene una responsabilidad unica. El `apiClient` maneja la cache de forma transparente, por lo que los servicios downstream no necesitan gestionar estado de cache.

## Testing

- Los tests usan Jest con soporte ESM (`ts-jest`).
- Mockee dependencias externas con `jest.spyOn()` sobre los exports singleton.
- Toda funcionalidad nueva debe incluir tests.
- Ejecute `npm test` antes de enviar un PR.

## Descargo de Responsabilidad Legal

Este proyecto es una herramienta de ingenieria inversa construida por la comunidad. Uselo de manera responsable y de acuerdo con los terminos de servicio de SAIJ.
