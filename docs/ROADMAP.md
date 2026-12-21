# Roadmap por dependencias

## Corte comercial F08–F10 y adelanto visual F11

El propietario autorizó el bloque comercial y reportó la conexión administrativa. Se implementaron búsqueda, listados, selector de moto, ficha y cotización anónima con validación contractual. La nueva portada conserva la marca con composición vectorial. La aceptación comercial depende de publicaciones reales, destino WhatsApp, dominio, fotografías propias y revisión de métricas. F11, contenidos y servicios requieren validación comercial.

## Corte administrativo F04.2–F07

Implementados layout, navegación, sesión, dashboard operativo, motocicletas y productos con sus recursos relacionados. La [matriz](api-contracts/ADMIN_MATRIX.md) documenta el contrato inspeccionado. La aprobación integral requiere validar cookies, roles, operaciones persistentes y conflictos en un entorno autorizado. Firebase sigue pendiente y las imágenes se registran por URL autorizada. No activar operaciones, contenido, seguridad avanzada sin revisión del propietario. El dashboard analítico permanece en F15.


La numeración identifica áreas de entrega. Para lanzar primero el MVP, ejecutar el mínimo de F13 y F14 antes de cerrar calidad. F12 se entrega por etapas tras F13 mínimo y antes del lanzamiento comercial. F15 y ampliaciones quedan para después. Toda integración depende del [contrato correspondiente](api-contracts/BACKEND_DEPENDENCIES.md).

| Fase y objetivo | Entregable | Depende de | Aceptación verificable | Riesgo principal |
|---|---|---|---|---|
| F01 Definir alcance y arquitectura | Plan, reglas y handoff | Inspección inicial | 16 documentos enlazados y decisiones abiertas explícitas | Confundir hipótesis con contratos |
| F02 Inicializar Angular | Workspace estricto, lockfile y CI | Aprobación F01 | Instalación limpia, lint, formato, test y build pasan | Peers incompatibles |
| F03 Unificar diseño | Tokens y controles base | F02, logo original LSG | Contraste AA y teclado comprobados en ambos temas | Rojo ilegible |
| F04 Separar layouts | Shells y navegación adaptable | F03 | Visitar inicio no descarga Admin y el acceso privado queda cerrado | Precarga involuntaria |
| F05 Proteger Admin | Sesión, guards y permisos | F04, auth | Recarga, expiración, denegación y salida probadas | Cookies bloqueadas |
| F06 Administrar motos | Editores jerárquicos | F05, API motos | Guardar y releer variante bajo generación correcta | Relaciones inválidas |
| F07 Administrar productos | Editores de catálogo, atributos, identificadores, imágenes y ajuste | F05, F06, escritura API | Releer producto asociado y mostrar conflicto de identificador | API parcial |
| F08 Facilitar descubrimiento | Listado, búsqueda, filtros y selector | F04, lectura pública y datos publicados de F07 | Recargar URL reproduce página y filtros sin borradores | Listings pendiente |
| F09 Confirmar detalle | Ficha y estado de compatibilidad | F08, ajuste API | Probar los tres estados y ficha inexistente | Falsa compatibilidad |
| F10 Convertir consultas | Lista temporal y enlace individual o múltiple | F09, contacto de F13 | Recuperar, editar y verificar texto y destino sin enviar | Pérdida de líneas |
| F11 Presentar taller | Home, ECU, servicios y contacto | F04, contenido de F13 | Consultar horarios y abrir contacto desde móvil | Datos vencidos |
| F12 Difundir trabajos | Proyectos, galerías, blog y editores | F13, medios | Borrador privado y artículo publicado navegable | Imágenes pesadas |
| F13 Gestionar contenido | CMS mínimo y configuración, luego campañas y FAQ | F05, publicación API | Cambiar destino y contenido sin despliegue e invalidar caché | Destino manipulado |
| F14 Informar disponibilidad | Estado y precio en MVP, luego inventario | F07, fuente comercial | Cambio visible al releer y estado desconocido explícito | Stock obsoleto |
| F15 Medir operación | Dashboard, reportes y administración avanzada de accesos y auditoría | F05, eventos y métricas | Totales conciliados por periodo y rol restringido | Exposición de datos |
| F16 Validar SEO, rendimiento y accesibilidad | Metadatos, mediciones y correcciones | Flujos MVP integrados | HTML indexable, presupuestos y revisión AA documentados | Regresión de hidratación |
| F17 Verificar seguridad y recorridos | Evidencia integral en staging | F16, API representativa | Flujos críticos y pruebas negativas pasan sin bloqueos abiertos | Diferencias con producción |
| F18 Publicar | Despliegue, monitoreo y reversión | F17, infraestructura y aprobación | Smoke público y privado y reversión ensayada | Cachés cruzadas |

## Camino crítico previsto

F01 → F02 → F03 → F04 → F05 → F06 → F07 → F08 → F09 → F10 → F16 → F17 → F18. Sin estimaciones es una secuencia lógica. Iniciar F13 mínimo tras F05 para desbloquear F10 y F11, y F14 mínimo tras F07. F11, F12 (proyectos y blog) y F14 mínimo también convergen en F16. F18 requiere esta rama editorial completa. Si la publicación de productos requiere precio o disponibilidad, adelantar ese tramo de F14 antes de F08.

Validar contratos en paralelo desde F02. Sin lectura pública, permisos efectivos, edición comercial o destino oficial, los mocks permiten desarrollar pero bloquean el lanzamiento. Aplicar pruebas, seguridad, SEO y accesibilidad desde cada fase y repetir F16–F18 en ampliaciones.

## Macroprompt 03 · F11, F12, F13 y avance F16

Portada, navegación y secciones SSR implementadas. F11 y F12 esperan contenido autorizado. F13 tiene configuración tipada y editor de desarrollo. La publicación depende de API, permisos y medios. La revisión F16 incluye noindex preventivo y mediciones locales. Para el siguiente bloque validar persistencia en entorno aislado y dominio antes de activar indexación.

## Macroprompt 04

F11 y F12 incorporan taller integral, especialidades, fichas, consultas y soporte de resultados. F13 queda en preview hasta disponer de publicación. F14 incorpora disponibilidad informativa. F15 añade dashboard por permisos y deja pendientes administración de identidades y auditoría. F16 y el adelanto F17 contienen pruebas, SSR y [controles de lanzamiento](RELEASE_CHECKLIST.md). No cerrar producción hasta validar los requisitos P0.
