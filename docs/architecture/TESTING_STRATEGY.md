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

En PR ejecutar npm ci, formato en modo comprobación, lint, pruebas sin watch y build de producción. Incorporar smoke E2E desde F04 y matriz completa antes de publicar. Usar datos sintéticos aislados, sin escrituras reales ni secretos en artefactos. Fallos bloquean integración hasta corregirlos y repetir. Registrar comandos, entorno y omisiones en handoff.

F02.1 configura CI para push y PR. Prettier comprueba src, JSON y MJS de raíz y YAML del workflow. La suite actual cubre tres rutas con RouterTestingHarness. La matriz anterior describe la cobertura objetivo.

Presupuestos de Angular CLI para initial de 500 kB aviso y 750 kB error, anyComponentStyle de 6 y 10 kB respectivamente. Línea base F02.1 de 248,31 kB. Revisar rendimiento y cambios de chunks en cada fase. Confirmar ausencia de código Admin en primera visita pública. Objetivos móviles p75 de LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Medir en laboratorio antes de publicar y contrastar con campo cuando haya tráfico suficiente. No inferir conformidad AA de una revisión automática.
