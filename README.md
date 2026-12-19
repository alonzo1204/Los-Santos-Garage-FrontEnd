# Los Santos Garage · Frontend

Portal comercial de un taller de motocicletas multimarca y panel privado para gestionar su oferta. El recorrido principal va desde la selección de una moto hasta una consulta por WhatsApp.

**F04.1 · Portal público provisional.** Usar Node 24.19.0 y npm 11.17.0. Desde la raíz detener ng serve antes de reinstalar, ejecutar `npm ci --engine-strict` y `npm start` para desarrollo en http://localhost:4200. En Windows se puede usar npm.cmd.

Ejecutar `npm run lint`, `npm run format:check`, `npm test -- --watch=false` y `npm run build`. Tras compilar, ejecutar `npm run test:smoke`. Instalar Chromium una vez por versión con `npm exec -- playwright install chromium --only-shell` y verificar con `npm run test:e2e`. Las pruebas usan puertos efímeros para SSR y 4281 para desarrollo y cierran sus servidores. Para revisión manual, `npm run serve:ssr` sirve el resultado en http://127.0.0.1:4000. Detener con Ctrl+C. No se necesita backend.

En [Inicio](http://localhost:4200/) se puede revisar la portada provisional con el [layout público](docs/architecture/LAYOUT_ARCHITECTURE.md). Bajo 768 px con tamaño de fuente estándar, abrir el menú y probar Escape y Tab. Solo Inicio está operativo. La ruta /admin únicamente informa que el panel no está disponible. No existe autenticación. No publicar esta base como panel privado.

Con npm start abrir [Sistema visual](http://localhost:4200/design-system) para revisar [marca](docs/design-system/BRAND_GUIDELINES.md), [tokens](docs/design-system/DESIGN_TOKENS.md) y [componentes](docs/design-system/COMPONENT_GUIDELINES.md). La ruta solo está disponible en desarrollo.

## Guía de lectura

| Para decidir | Documentos |
|---|---|
| Qué lanzar y en qué orden | [Alcance](docs/PROJECT_SCOPE.md) · [Fases y ruta crítica](docs/ROADMAP.md) |
| Cómo desarrollar | [Reglas](AGENTS.md) · [Arquitectura](docs/architecture/FRONTEND_ARCHITECTURE.md) · [Estructura](docs/architecture/PROJECT_STRUCTURE.md) · [Versiones](docs/architecture/TECH_STACK.md) |
| Cómo conectar los repositorios | [Integración](docs/api-contracts/INTEGRATION_STRATEGY.md) · [Evidencia del backend](docs/api-contracts/BACKEND_DEPENDENCIES.md) |
| Cómo evaluar calidad | [Seguridad](docs/architecture/SECURITY_STRATEGY.md) · [Pruebas](docs/architecture/TESTING_STRATEGY.md) · [Diseño](docs/design-system/DESIGN_SYSTEM_PLAN.md) |
| Cómo retomar el trabajo | [Estado](docs/handoff/CURRENT_STATUS.md) · [Última entrega](docs/handoff/LATEST_IMPLEMENTATION.md) · [Validaciones](docs/handoff/TEST_RESULTS.md) · [Decisiones](docs/handoff/PENDING_REVIEW.md) |
