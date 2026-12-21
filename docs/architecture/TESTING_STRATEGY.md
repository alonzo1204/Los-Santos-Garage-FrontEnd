# Estrategia de verificación

| Nivel | Evidencia esperada |
|---|---|
| Unidad con Vitest | Mapeos incompletos, filtros, cantidades, vencimiento, mensajes con tildes y caracteres reservados, destino inválido |
| Componentes con TestBed | Formularios, teclado, foco, mensajes anunciados y transiciones entre carga, error, vacío y éxito |
| Integración HTTP | HttpTestingController verifica parámetros, cancelación, errores y ausencia de credenciales fuera de la API. Contrastar fixtures con OpenAPI y staging autorizado |
| SSR e hidratación | Solicitud directa devuelve contenido y status correctos. Sin globals del navegador, peticiones iniciales duplicadas ni datos privados entre solicitudes |
| E2E Playwright | Móvil y escritorio en Chromium, WebKit y Firefox. Filtrar → ficha → cotizar → interceptar enlace sin enviar. Admin con y sin permiso, renovación simultánea, salida y publicación visible en Public |
| Revisión manual | Lector de pantalla, teclado, zoom, contraste, conexión lenta, dispositivo móvil real y recuperación ante error |

## Controles locales y CI

En PR ejecutar npm ci, formato en modo comprobación, lint, pruebas sin watch y build de producción. Ejecutar smoke HTTP y Chromium tras compilar y ampliar la matriz antes de publicar. Usar datos sintéticos aislados, sin escrituras reales ni secretos en artefactos. Fallos bloquean integración hasta corregirlos y repetir. Registrar comandos, entorno y omisiones en handoff.

F02.2 configura CI para push y PR, con límite de 15 minutos. ESLint y Prettier incluyen las nuevas pruebas. Vitest cubre tres rutas con RouterTestingHarness. Tras npm run build, npm run test:smoke usa node:test y el handler compilado para validar respuestas públicas, shell administrativa vacía, cabeceras, rechazo de Host y fallo explícito del proceso con configuración inválida. npm run test:e2e ejecuta Chromium headless. Comprueba que el h1 SSR conserva identidad tras hidratación, que desaparece el marcador ngh, que funcionan los enlaces y que no se registran excepciones, errores de consola o diagnósticos de hidratación. Se exceptúan el 404 deliberado y el 401 de la restauración simulada en la URL exacta. Ambos servidores usan loopback con puerto asignado por el SO, cierre de conexiones y espera del evento close. Actualizar comprobaciones de marcas Angular al migrar de versión.

Presupuestos de Angular CLI para initial de 500 kB aviso y 750 kB error, anyComponentStyle de 6 y 10 kB respectivamente. Línea base F02.1 de 248,31 kB. Revisar rendimiento y cambios de chunks en cada fase. Confirmar ausencia de código Admin en primera visita pública. Objetivos móviles p75 de LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Medir en laboratorio antes de publicar y contrastar con campo cuando haya tráfico suficiente. No inferir conformidad AA de una revisión automática.

## F03.1

Vitest añade siete pruebas de componentes. Playwright inicia una aplicación de desarrollo temporal en 127.0.0.1:4281 y conserva SSR compilado en loopback efímero. Verifica identidad binaria del logo, 404 de la demostración en producción, fuentes locales, controles, contraste, teclado, reducción de movimiento, temas y dimensiones. [Guía](../design-system/COMPONENT_GUIDELINES.md).

## F04.1 · Layout y rutas

Vitest usa RouterTestingHarness para composición, destinos activos, Escape y separación de áreas. El smoke de Node comprueba la nueva estructura del encabezado h1 en el HTML. Playwright usa el build SSR para el portal, mantiene la prueba de identidad del nodo hidratado y abre el showcase en desarrollo separado. El servidor de pruebas desactiva la preoptimización de Vite para evitar conflictos de caché con otros ng serve.

Comprobar 320, 375, 768, 1024 y 1440 px y texto al 200 %. axe-core se ejecuta en el menú móvil abierto y escritorio. Recorrer Tab, Enter, Espacio y Escape desde una URL inexistente. Verificar título, foco, enlaces, recursos y carga diferida. La ampliación CSS no sustituye zoom nativo ni revisión con lector de pantalla. Guardar capturas locales fuera de public y dist.

## F04.2–F07

Vitest cubre componentes, router, permisos y cliente HTTP con HttpTestingController. Playwright usa Chromium con el handler compilado y page.route para /api/v1. Incluye autenticación, cambios de permiso, renovación, conflictos, CRUD, revisión, precios, navegación móvil y axe. Los PNG de revisión están en .angular/review y contienen datos sintéticos. CI ya descubre los nuevos spec.ts y e2e.mjs. No se añaden servicios, secretos ni trabajo de persistencia a CI.

La evidencia contractual no valida un servidor vivo. El plan posterior exige cuentas aisladas de lectura, gestión, publicación y verificación, comprobar expiración de cookie, datos tras recarga, conflictos simultáneos y reversión controlada por el responsable del entorno. Repetir con teclado, lector de pantalla y navegadores adicionales.

## Macroprompt 02

Usar HttpTestingController para controlar la lectura anónima, los alias, la cancelación y la revalidación. Playwright combina un servidor de contrato efímero para SSR con respuestas de navegador interceptadas para comprobar búsqueda, filtros compartibles, selección, ficha, precio, retirada, expiración, galería y enlaces sin envío. Las pruebas de la portada conservan la identidad del nodo hidratado y la separación de Admin. Probar 320, 375, 390, 768, 1024, 1440 y 1920 px. Revisar .angular/review/store-qa-*.png. La CI existente incluye los nuevos tests por patrón. Las medidas de tamaño no sustituyen LCP, CLS e INP reales.

## Macroprompt 03

La CI existente descubre los nuevos specs y E2E sin credenciales. HttpTestingController verifica File y DTO de medios. Playwright valida 503, limpieza diferida, permisos, vistas editoriales, anchos 320/375/390/768/1024/1440/1920, teclado y axe. Evaluar las capturas también manualmente. Las lecturas locales de catálogo y Chromium se ejecutan por separado según README. No añadirlas a CI sin muestra aislada. La prueba de persistencia queda pendiente de Storage y autorización.

## Macroprompt 04

Vitest cubre máximos, unidades, datos faltantes, diferencias, solicitudes y cancelación de páginas. Playwright añade SSR de especialidades, consulta sintética, comparador y editores, disponibilidad y métricas. El editor técnico inicia vacío. Las curvas se introducen desde la prueba. Las capturas en .angular/review/macro04 separan API local, contrato y preview. La lectura pública recorre la paginación anunciada, sin fijar el total de publicaciones. CI mantiene sus patrones de descubrimiento y Chromium. Firefox y WebKit requieren instalar los motores y repetir la validación.
