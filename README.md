# Los Santos Garage · Frontend

Portal comercial de un taller de motocicletas multimarca y panel privado para gestionar su oferta. El recorrido principal va desde la selección de una moto hasta una consulta por WhatsApp.

**F02.1 · Workspace en revisión.** Usar Node 24.19.0 y npm 11.17.0. Desde la raíz ejecutar `npm ci` y `npm start` para desarrollo en http://localhost:4200. En Windows se puede usar npm.cmd.

Ejecutar `npm run lint`, `npm run format:check`, `npm test -- --watch=false` y `npm run build`. Tras compilar, `npm run serve:ssr` sirve el resultado en http://127.0.0.1:4000. Detener con Ctrl+C. No se necesita backend.

La raíz muestra la marca y /admin únicamente informa que el panel no está disponible. No existe autenticación. No publicar esta base como panel privado.

## Guía de lectura

| Para decidir | Documentos |
|---|---|
| Qué lanzar y en qué orden | [Alcance](docs/PROJECT_SCOPE.md) · [Fases y ruta crítica](docs/ROADMAP.md) |
| Cómo desarrollar | [Reglas](AGENTS.md) · [Arquitectura](docs/architecture/FRONTEND_ARCHITECTURE.md) · [Estructura](docs/architecture/PROJECT_STRUCTURE.md) · [Versiones](docs/architecture/TECH_STACK.md) |
| Cómo conectar los repositorios | [Integración](docs/api-contracts/INTEGRATION_STRATEGY.md) · [Evidencia del backend](docs/api-contracts/BACKEND_DEPENDENCIES.md) |
| Cómo evaluar calidad | [Seguridad](docs/architecture/SECURITY_STRATEGY.md) · [Pruebas](docs/architecture/TESTING_STRATEGY.md) · [Diseño](docs/design-system/DESIGN_SYSTEM_PLAN.md) |
| Cómo retomar el trabajo | [Estado](docs/handoff/CURRENT_STATUS.md) · [Última entrega](docs/handoff/LATEST_IMPLEMENTATION.md) · [Validaciones](docs/handoff/TEST_RESULTS.md) · [Decisiones](docs/handoff/PENDING_REVIEW.md) |
