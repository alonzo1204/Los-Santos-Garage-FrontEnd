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

F02.2 configura CI para push y PR, con límite de 15 minutos. ESLint y Prettier incluyen las nuevas pruebas. Vitest cubre tres rutas con RouterTestingHarness. Tras npm run build, npm run test:smoke usa node:test y el handler compilado para validar respuestas públicas, shell administrativa vacía, cabeceras, rechazo de Host y fallo explícito del proceso con configuración inválida. npm run test:e2e ejecuta Chromium headless. Comprueba que el h1 SSR conserva identidad tras hidratación, que desaparece el marcador ngh, que funcionan los enlaces y que no se registran excepciones, errores de consola o diagnósticos de hidratación. Solo se exceptúa el aviso de recurso 404 de la URL intencional. Ambos servidores usan loopback con puerto asignado por el SO, cierre de conexiones y espera del evento close. Actualizar comprobaciones de marcas Angular al migrar de versión.

Presupuestos de Angular CLI para initial de 500 kB aviso y 750 kB error, anyComponentStyle de 6 y 10 kB respectivamente. Línea base F02.1 de 248,31 kB. Revisar rendimiento y cambios de chunks en cada fase. Confirmar ausencia de código Admin en primera visita pública. Objetivos móviles p75 de LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Medir en laboratorio antes de publicar y contrastar con campo cuando haya tráfico suficiente. No inferir conformidad AA de una revisión automática.

## F03.1

Vitest añade siete pruebas de componentes. Playwright inicia una aplicación de desarrollo temporal en 127.0.0.1:4281 y conserva SSR compilado en loopback efímero. Verifica identidad binaria del logo, 404 de la demostración en producción, fuentes locales, controles, contraste, teclado, reducción de movimiento, temas y dimensiones. [Guía](../design-system/COMPONENT_GUIDELINES.md).

## F04.1 · Layout y rutas

Vitest usa RouterTestingHarness para composición, destinos activos, Escape y separación de áreas. El smoke de Node comprueba la nueva estructura del encabezado h1 en el HTML. Playwright usa el build SSR para el portal, mantiene la prueba de identidad del nodo hidratado y abre el showcase en desarrollo separado. El servidor de pruebas desactiva la preoptimización de Vite para evitar conflictos de caché con otros ng serve.

Comprobar 320, 375, 768, 1024 y 1440 px y texto al 200 %. axe-core se ejecuta en el menú móvil abierto y escritorio. Recorrer Tab, Enter, Espacio y Escape desde una URL inexistente. Verificar título, foco, enlaces, recursos y carga diferida. La ampliación CSS no sustituye zoom nativo ni revisión con lector de pantalla. Guardar capturas locales fuera de public y dist.
