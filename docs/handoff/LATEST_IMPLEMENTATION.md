# Última implementación · F04.2–F07

El layout privado se carga tras el guard. El login y el dashboard tienen componentes diferidos. Motocicletas y productos comparten catálogo, formularios reactivos, paginación, filtros, pickers y acciones de estado con campos explícitos por recurso. El registro de permisos evita exponer navegación sin destino o acciones no autorizadas. Los selectores cancelan búsquedas y reinician los niveles inferiores al cambiar el padre. Las opciones se paginan. Cuando falta permiso de lectura de una relación, el editor admite un UUID conocido y deja su validación al servidor.

## Archivos y decisiones

- src/app/core/api/config.ts y core/auth/{session,guards,session.spec}.ts implementan prefijo local, respuestas, errores, sesión en memoria, interceptor, guards y pruebas. proxy.conf.json solo se activa con el comando documentado.
- src/app/admin/admin.routes.ts, admin-page.ts, navigation.ts y layout/ contienen rutas, permisos, menú, estilos, errores, título y pruebas de estructura. login/ y dashboard/ usan la identidad LSG sin indicadores comerciales simulados.
- src/app/admin/catalog/ contiene api.ts, filters.ts, fields.ts, picker.ts, catalog.{ts,html,css}, editor.{ts,html} y editor.spec.ts. Las operaciones conservan los decimales en texto, omiten padres inmutables, separan transiciones y guardan secciones independientemente. El editor mantiene los datos ante errores recuperables. Los dictámenes y la integridad se delegan al backend.
- src/app/app.spec.ts, public/public-layout.spec.ts, tests/navigation.e2e.mjs y tests/public.e2e.mjs sustituyen las expectativas del marcador anterior por login y conservan las comprobaciones públicas. tests/admin.e2e.mjs y tests/smoke.test.mjs verifican flujos y rutas profundas.
- AGENTS.md, README.md, docs/ROADMAP.md, docs/architecture/{PROJECT_STRUCTURE,SECURITY_STRATEGY,TESTING_STRATEGY,LAYOUT_ARCHITECTURE}.md, docs/api-contracts/{INTEGRATION_STRATEGY,BACKEND_DEPENDENCIES,ADMIN_MATRIX}.md y los cuatro handoffs registran metodología, ejecución, límites y evidencia.

Se mantuvieron las dependencias y presupuestos. Se eligieron select y dialog nativos, confirmación del navegador y estados accesibles en línea. El dashboard obtiene disponibilidad de health/ready. La galería solo registra metadatos de URL HTTPS, sin simular subida. La lista de productos no recibe imagen ni publicación en su DTO. Se consultan por sección sin multiplicar peticiones por fila.

## Revisión local

Ver [arranque](../../README.md) y [rutas](../architecture/LAYOUT_ARCHITECTURE.md). Capturas de Chromium en .angular/review, excluidas de Git, con identidad y registros sintéticos. login.png, dashboard.png, productos.png, movil.png, variante.png, conflicto.png, listings.png y compatibilidades.png.

No se modificaron backend, datos, permisos ni infraestructura. Quedan fuera operaciones, contenidos, seguridad avanzada, analítica, pagos, registro público y catálogo público.
