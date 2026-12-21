# Taller y agenda

Sin contratos de taller en el router revisado. WhatsApp sirve para solicitar atención sin reservar.

| Prioridad y entidad | DTO y operaciones requeridas | Permiso funcional, reglas y aceptación |
|---|---|---|
| P0 Servicios y categorías | categoría, slug, alcance, marca, variante, año, precio y moneda. Consultar visibles, editar y publicar | Editores de taller y publicador. Validar fechas, relaciones, importes y estados. Un borrador carece de detalle público |
| P1 Solicitud y agenda | servicio, moto, preferencia, canal y estado. Crear, confirmar, reprogramar, cancelar | Recepción. Comprobar capacidad y zona horaria en servidor. Una preferencia no ocupa plaza. Dos confirmaciones concurrentes no duplican reserva |
| P1 Cliente y motocicleta | identidad mínima, contacto, consentimiento y relación de propiedad. Alta y rectificación privadas | Recepción autorizada. Minimización, plazos de conservación y acceso por ámbito. Sin registro público obligatorio |
| P1 Orden, diagnóstico y técnico | solicitud, responsable, diagnóstico, presupuesto por moneda, autorización, servicios y evidencias. Asignar, aprobar y transicionar | Taller y supervisor. Recepción → evaluación → diagnóstico → cotización → aprobación → ejecución → control → entrega. Impedir ejecución sin aprobación |
| P1 Historial técnico | eventos de orden, piezas consumidas, controles y resultados vinculados. Consultar por moto | Lectura restringida. Conservar el historial de correcciones sin revelar clientes o matrículas en el portal |

## Contrato común propuesto para cada fila

Sin rutas HTTP asignadas. Backend debe confirmar nombres de permisos y DTO antes de activar clientes. Cada colección necesita GET por ID y lista filtrada por estado y relación, page, limit acotado, total y orden estable por ID, salvo indicadores agregados sin paginación. Altas por POST, cambios por PATCH versionado, comandos de transición idempotentes. Devolver ID, versión, estado y marcas de tiempo. Conflicto 409 si la versión cambió. Validar campos y vínculos en servidor y probar 400, 401, 403, 404 y conflictos concurrentes. Separar lectura, edición, aprobación y auditoría por dominio. Mantener sesión, CSRF y no-store para operaciones privadas. Auditar cambios sin secretos. No exponer registros privados por SSR.

P0 requerido para lanzamiento comercial, P1 para operación integral y P2 para ampliaciones.
