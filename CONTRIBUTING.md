# Contribuir a SAIJ MCP

¡Gracias por tu interés en mejorar el servidor SAIJ MCP! Este proyecto tiene como objetivo proporcionar la mejor interfaz posible entre la información jurídica argentina y los Modelos de Lenguaje de Gran Escala (LLMs).

## Cómo Contribuir

1.  **Reportar Errores**: Abre un "issue" describiendo el error y cómo reproducirlo.
2.  **Sugerir Funcionalidades**: ¿Tienes una idea para una nueva herramienta o filtro? ¡Abre un issue!
3.  **Enviar Pull Requests**:
    *   Haz un fork del repositorio.
    *   Crea una nueva rama: `git checkout -b feat/mi-nueva-funcionalidad`.
    *   Realiza tus cambios y asegúrate de que sigan los estándares de codificación del proyecto.
    *   **Añade tests** para cualquier nueva funcionalidad.
    *   Ejecuta la suite de pruebas: `npm test`.
    *   Envía un PR con una descripción clara de tus cambios.

## Configuración de Desarrollo

1.  `npm install`
2.  `npm run build`
3.  `npm test`

## Estructura del Proyecto

- `src/services`: Lógica central (cliente API, extracción, búsqueda).
- `src/types`: Esquemas Zod e interfaces TypeScript.
- `src/server.ts`: Registro de herramientas MCP.
- `tests/`: Suite de pruebas exhaustiva.

## Descargo de Responsabilidad Legal

Este proyecto es una herramienta comunitaria de ingeniería inversa. Úsala de manera responsable y de acuerdo con los términos de servicio de SAIJ.
