# Entrega local · Macroprompt 04

Frontend basado en 9315a0454ae03be9879b607b56a13e2aea63f31d. Backend inspeccionado inicialmente en aa77240a228ab8b6c7943fef3d66f98d84074572 y revisado al cierre en 17be3e53e781daeb8871fb4e6b21e5812a58c07f. El último commit enriquece datos de catálogo y herramientas de clasificación sin cambiar src/routes ni src/modules. Los cambios son exclusivos del frontend.

## Experiencia de taller

- F11. public/pages/home, commerce.ts, navigation.ts y rutas cliente/servidor. Se conserva el logo y la ilustración. Los cinco pilares pertenecen al mismo negocio. Una entrada Performance agrupa las dos especialidades con enlaces directos desde portada. Se evita un megamenú adicional para tres destinos.
- F11–F12. public/editorial, performance y workshop. Fichas de mantenimiento, aceite, reparación y atención general con precio bajo consulta. Las otras especialidades tienen páginas propias. Los trabajos reales, marcas atendidas y gráficos de clientes esperan material revisado.
- Inquiry y quotation. El formulario toma la moto elegida o referencias manuales, registra preferencias solo en memoria y prepara el texto. Se puede agregar una solicitud de servicio al mensaje de repuestos sin sumarla al subtotal. Las líneas de repuestos siguen revalidándose.
- DynoChart. SVG diferido, series conmutables, valores en foco, máximos, comparación condicionada y tabla. Los puntos de prueba se introducen desde tests, nunca se incluyen con el portal. No hay integración directa con el equipo.
- F13. preview/lab.ts y preview.routes.dev.ts. Ocho secciones de edición de servicio, editor de corridas y enlaces de evidencia en desarrollo. Coexisten con /cms-preview. Sin publicación ni almacenamiento.
- F14–F15. admin/layout, dashboard, admin.routes.ts y admin/catalog. Indicadores autorizados con totales del servidor, vista comercial bajo demanda, disponibilidad filtrada, vista previa de publicación, retorno a filtros y cambios separados. Se conserva la carga de medios administrados por el backend.
- F16 y adelanto F17. seo.ts, server.ts y core/analytics.ts. Metadatos de taller, cabeceras defensivas y eventos inactivos. bike-picker.ts limita las opciones por nivel y cancela consultas. Sin cambios de dependencias, presupuestos o infraestructura.

## Documentos principales

[Requisitos editoriales](../api-contracts/CMS_BACKEND_REQUIREMENTS.md) · [Taller](../api-contracts/WORKSHOP_BACKEND_REQUIREMENTS.md) · [Operaciones](../api-contracts/OPERATIONS_BACKEND_REQUIREMENTS.md) · [Dyno](../api-contracts/PERFORMANCE_DYNO_REQUIREMENTS.md) · [Control Center](../design-system/LSG_CONTROL_CENTER.md) · [Performance](../design-system/LSG_PERFORMANCE_DYNO.md) · [Despliegue](../DEPLOYMENT_READINESS.md).

## Clasificación

| Área | Evidencia |
|---|---|
| Catálogo público y media demo | Implementado y verificado contra backend real de desarrollo en lectura |
| Taller, especialidades, navegación y servicios | Implementación SSR con información confirmada y verificación local. Edición externa pendiente |
| Proyectos con resultados y gráficas | Implementados con dependencia externa pendiente. Cálculos y previsualización con datos controlados |
| WhatsApp, cotización, administración, indicadores, producto, disponibilidad y gestión de imágenes | Implementados y verificados mediante contratos simulados. Faltan pruebas privadas persistentes |
| CMS, servicio y Dyno privados, agenda, órdenes, historial, inventario, usuarios y auditoría | Bloqueados por contrato inexistente. Solo editores de desarrollo donde se indica |
| Analítica | Interfaz inactiva. Sin contrato ni recolección |
| SEO, accesibilidad y preparación de producción | Implementación parcial. Pendientes dominio, navegadores adicionales, métricas de campo y checklist |
