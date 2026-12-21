# Operaciones

Existen listado de productos, listings con filtros de disponibilidad, autenticación y health. No hay contrato de existencias, informes, administración de identidades, eventos ni auditoría consultable.

| Prioridad y entidad | DTO y operaciones requeridas | Permiso funcional, reglas y aceptación |
|---|---|---|
| P0 Oferta existente | GET y PATCH de listing con precio, moneda y availability | listings.read y listings.update. Consultar [matriz](ADMIN_MATRIX.md). Cambiar disponibilidad no crea movimientos |
| P1 Inventario | producto, almacén, ubicación, unidad, físico, reservado, disponible y mínimo. Consultar saldos y alertas | Operador autorizado por almacén. El servidor valida unidad, disponibilidad y calcula saldos consistentes |
| P1 Movimientos | producto, origen, destino, cantidad, tipo, motivo, orden, referencia e idempotencia. Entrada, salida, ajuste, reserva, liberación y reverso | Operaciones y autorización especial para ajuste. Transacción atómica, concurrencia sin doble consumo de ventas, repuestos o consumibles |
| P1 Dashboard | totales por ámbito, período y estado, hora de corte. GET de agregados | Dashboard y lectura de cada dominio. Omitir datos denegados y distinguir ausencia de cero |
| P1 Usuarios, roles y permisos | identificadores, estado y asignaciones. Consultar, activar y desactivar | Administración segregada. Impedir autoescalamiento y retirada del último administrador. Revocar sesiones al desactivar |
| P1 Auditoría | actor, operación, entidad, fecha y resultado. Consulta inmutable por rango y cursor | Auditor autorizado. Sin claves, cookies, tokens ni contenido personal en eventos |
| P2 Analítica | tipo de evento y fecha agregada. Registrar y resumir | Consentimiento y límites de volumen. No incluir texto, teléfono o búsquedas libres. Una consulta no cuenta como venta |
| P2 Importación y exportación | lote, esquema, hash, errores por fila y confirmación. Validar antes de aplicar | Permiso separado, deduplicación, neutralizar prefijos de fórmula CSV, probar reintentos. Ninguna importación desde Angular hoy |

## Contrato común propuesto para cada fila

Sin rutas HTTP asignadas. Backend debe confirmar nombres de permisos y DTO antes de activar clientes. Cada colección necesita GET por ID y lista filtrada por estado y relación, page, limit acotado, total y orden estable por ID, salvo indicadores agregados sin paginación. Altas por POST, cambios por PATCH versionado, comandos de transición idempotentes. Devolver ID, versión, estado y marcas de tiempo. Conflicto 409 si la versión cambió. Validar campos y vínculos en servidor y probar 400, 401, 403, 404 y conflictos concurrentes. Separar lectura, edición, aprobación y auditoría por dominio. Mantener sesión, CSRF y no-store para operaciones privadas. Auditar cambios sin secretos. No exponer registros privados por SSR.

P0 requerido para lanzamiento comercial, P1 para operación integral y P2 para ampliaciones.
