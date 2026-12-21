# Performance y Dyno Lab

Sin contrato de dinamómetro. Los archivos de mapas ECU quedan fuera del CMS.

| Prioridad y entidad | DTO y operaciones requeridas | Permiso funcional, reglas y aceptación |
|---|---|---|
| P0 Especialidades | descripción, servicios, compatibilidad y ficha opcional del equipo. Consultar y publicar | Editor y responsable de publicación. Referencias activas, sin compatibilidad universal ni ganancias prometidas |
| P1 Proyecto y resultado | modelo, variante, año, objetivo, configuración, modificaciones, combustible, servicios, fecha, productos y galería. Vincular y publicar una proyección revisada | Técnico y aprobador distintos. Sin datos del cliente, VIN ni placa. Retirar el proyecto oculta sus resultados |
| P1 Corridas y muestras | resultado, fecha, método, condiciones, corrección, rueda o cigüeñal, unidades y puntos RPM con potencia o torque. Lectura por corrida, alta validada y revisión | Técnico. Verificar números finitos, RPM únicas positivas y unidad. Comparar solo bases equivalentes. Valores ausentes no generan picos ni diferencias |
| P1 Multimedia | referencia de gráfico, fotos, vídeo, créditos, alt y derechos. Asociar activos autorizados | Moderación. Una gráfica rasterizada se muestra como imagen sin reconstrucción numérica |
| P2 CSV | versión del formato del equipo, separador, unidades, filas y errores. Validación y confirmación de lote | Importador autorizado. Rechazar fórmulas, formatos desconocidos y duplicados. Esperar muestra real del fabricante |

## Contrato común propuesto para cada fila

Sin rutas HTTP asignadas. Backend debe confirmar nombres de permisos y DTO antes de activar clientes. Cada colección necesita GET por ID y lista filtrada por estado y relación, page, limit acotado, total y orden estable por ID, salvo indicadores agregados sin paginación. Altas por POST, cambios por PATCH versionado, comandos de transición idempotentes. Devolver ID, versión, estado y marcas de tiempo. Conflicto 409 si la versión cambió. Validar campos y vínculos en servidor y probar 400, 401, 403, 404 y conflictos concurrentes. Separar lectura, edición, aprobación y auditoría por dominio. Mantener sesión, CSRF y no-store para operaciones privadas. Auditar cambios sin secretos. No exponer registros privados por SSR.

P0 requerido para lanzamiento comercial, P1 para operación integral y P2 para ampliaciones.
