# Los Santos Garage · Frontend

Portal comercial de un taller de motocicletas multimarca y panel privado para gestionar su oferta. El recorrido principal va desde la selección de una moto hasta una consulta por WhatsApp.

**Macroprompt 04 · Taller integral, Dyno Lab y Control Center en revisión.** Usar Node 24.19.0 y npm 11.17.0. Desde la raíz detener ng serve antes de reinstalar, ejecutar `npm ci --engine-strict` y `npm start` para desarrollo en http://localhost:4200. En Windows se puede usar npm.cmd.

Ejecutar `npm run lint`, `npm run format:check`, `npm test -- --watch=false` y `npm run build`. Tras compilar, ejecutar `npm run test:smoke`. Instalar Chromium una vez por versión con `npm exec -- playwright install chromium --only-shell` y verificar con `npm run test:e2e`. Las pruebas usan puertos efímeros para SSR y 4281 para desarrollo y cierran sus servidores. Para revisión manual, `npm run serve:ssr` sirve el resultado en http://127.0.0.1:4000. Detener con Ctrl+C. Las pruebas contractuales funcionan sin datos reales. El portal requiere la API para mostrar inventario publicado.

## Tienda pública

Visita [Inicio](http://localhost:4200/), [Catálogo](http://localhost:4200/catalogo), /catalogo/:slug y [Cotización](http://localhost:4200/cotizacion). Solo se presentan publicaciones del backend. Con la API apagada se mantienen la identidad, navegación y mensajes de indisponibilidad.

- npm start usa proxy.conf.json por defecto en desarrollo. SSR lee LSG_PUBLIC_API en el proceso del servidor, con valor local predeterminado http://127.0.0.1:3000/api/v1. El handler compilado incluye exclusivamente un puente GET público de mismo origen para productos, motocicletas y medios. No despliegues la configuración local sin revisar el host y el proxy.
- Antes de compilar, el propietario puede configurar en src/index.html etiquetas meta con name igual a lsg-whatsapp para el número internacional autorizado, lsg-origin para el origen HTTPS definitivo sin barra final y lsg-quote-hours para la caducidad en horas. Sin número no se genera enlace de contacto y se conserva la copia manual. Sin dominio no se emite canonical.
- Consulta la [matriz pública](docs/api-contracts/PUBLIC_MATRIX.md), [arquitectura de cotización](docs/architecture/QUOTATION_ARCHITECTURE.md) y [guía comercial](docs/design-system/COMMERCIAL_UX_GUIDELINES.md). Los datos de QA y las capturas locales no son inventario.

## Experiencia comercial

También están disponibles /servicios, /proyectos, /blog, /nosotros y /contacto. Sin contenido aprobado se omiten las fichas. Abrir [vista previa CMS](http://localhost:4200/cms-preview) con npm start para probar entradas y configuración en memoria. La versión compilada de producción excluye este editor y rechaza las publicaciones marcadas DEMO. El servidor local bloquea la indexación.

Con la API de desarrollo autorizada en 3000 y el repositorio hermano, ejecutar `node tests/catalog-read.mjs` para comprobar la muestra de diciembre mediante GET. Para capturas y tiempos locales usar `node tests/local-catalog.mjs` con el puerto 4282 libre. Ver .angular/review/macro04. No ejecutar contra producción.

Revisar [LSG Signature](docs/design-system/LSG_SIGNATURE.md), [material pendiente](docs/COMMERCIAL_CONTENT_REQUIREMENTS.md), [arquitectura CMS](docs/architecture/CMS_ARCHITECTURE.md) y [media administrada](docs/architecture/MEDIA_ARCHITECTURE.md). En Admin entrar por Productos → Ficha → Imágenes. Storage requiere activación externa.

## Taller y rendimiento

Con `npm start` abrir [Performance](http://localhost:4200/performance), [ECU](http://localhost:4200/reprogramaciones), [Dyno Lab](http://localhost:4200/dinamometro) y [mantenimiento](http://localhost:4200/servicios/mantenimiento). La consulta no confirma agenda ni garantiza resultados. La selección de moto usa búsqueda y páginas remotas.

El [editor de taller](http://localhost:4200/workshop-preview) solo existe en desarrollo. Permite revisar una ficha de servicio o introducir corridas manuales sin persistencia. Usar datos de prueba. La página privada /admin/disponibilidad exige listings.read. Los indicadores del dashboard dependen de permisos y de los totales del servidor.

Ver [arquitectura de taller](docs/architecture/WORKSHOP_ARCHITECTURE.md), [Dyno](docs/architecture/PERFORMANCE_ARCHITECTURE.md), [hosting](docs/DEPLOYMENT_READINESS.md) y [lista de lanzamiento](docs/RELEASE_CHECKLIST.md).

## Administración local

1. Para revisar sin datos reales ejecuta los controles anteriores. No existe un usuario de demostración en la aplicación.
2. Para integración usa exclusivamente una instancia aislada autorizada, con su entorno y cuentas de prueba preparados por backend. En Los-Santos-Garage-BackEnd, con sus dependencias instaladas y configuración aprobada, ejecuta `npm run dev`. El ejemplo del servidor define puerto 3000, prefijo /api/v1 y orígenes localhost en 4200 y 4201. Verifica primero la revisión y el destino de la base. No inicialices ni modifiques datos desde el frontend.
3. Desde la raíz frontend ejecuta `npm start` y abre http://localhost:4200/admin/login. El proxy conserva el origen y apunta a 127.0.0.1 en el puerto 3000. No habilitarlo hacia producción. Sin proxy o sin API puede aparecer un aviso de recuperación al abrir login.
4. Para otros entornos configurar en el HTML la etiqueta `<meta name="lsg-api" content="/api/v1">` antes del arranque si cambia el prefijo. Mantener mismo origen mediante reverse proxy y alinear rutas de cookies y controles CSRF. El servidor SSR no incluye proxy de autenticación ni de administración.

Consultar [contratos y permisos](docs/api-contracts/ADMIN_MATRIX.md), [resultados](docs/handoff/TEST_RESULTS.md) y [bloqueos](docs/handoff/PENDING_REVIEW.md). El propietario comunicó que conectó Admin con el backend. Las pruebas automatizadas de esta entrega usan respuestas controladas. La aceptación contra backend real sigue abierta.

Con npm start abrir [Sistema visual](http://localhost:4200/design-system) para revisar [marca](docs/design-system/BRAND_GUIDELINES.md), [tokens](docs/design-system/DESIGN_TOKENS.md) y [componentes](docs/design-system/COMPONENT_GUIDELINES.md). La ruta solo está disponible en desarrollo.

## Guía de lectura

| Para decidir | Documentos |
|---|---|
| Qué lanzar y en qué orden | [Alcance](docs/PROJECT_SCOPE.md) · [Fases y ruta crítica](docs/ROADMAP.md) |
| Cómo desarrollar | [Reglas](AGENTS.md) · [Arquitectura](docs/architecture/FRONTEND_ARCHITECTURE.md) · [Estructura](docs/architecture/PROJECT_STRUCTURE.md) · [Versiones](docs/architecture/TECH_STACK.md) |
| Cómo conectar los repositorios | [Integración](docs/api-contracts/INTEGRATION_STRATEGY.md) · [Evidencia del backend](docs/api-contracts/BACKEND_DEPENDENCIES.md) |
| Cómo evaluar calidad | [Seguridad](docs/architecture/SECURITY_STRATEGY.md) · [Pruebas](docs/architecture/TESTING_STRATEGY.md) · [Diseño](docs/design-system/DESIGN_SYSTEM_PLAN.md) |
| Cómo retomar el trabajo | [Estado](docs/handoff/CURRENT_STATUS.md) · [Última entrega](docs/handoff/LATEST_IMPLEMENTATION.md) · [Validaciones](docs/handoff/TEST_RESULTS.md) · [Decisiones](docs/handoff/PENDING_REVIEW.md) |
