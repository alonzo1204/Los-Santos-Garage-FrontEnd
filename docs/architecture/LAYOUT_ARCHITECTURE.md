# Propuesta para F04 · Sin implementar

## Composición

App mantiene el outlet raíz. Declarar primero /admin y después el árbol público, con loadChildren por área y loadComponent para páginas. Cada layout posee su navegación y un outlet. Evitar importaciones de Admin desde Public, compartir solo primitivas y mantener separados los proveedores. Conservar el 404 público con estado HTTP real, SSR e hidratación. Admin seguirá en CSR con no-store y noindex. Las futuras rutas protegidas requerirán autorización del servidor.

## F04.1 · Public Layout

Empezar por el enlace de salto, header, logo WebP con nombre accesible, navegación principal y footer. Una sola región main, reutilizando o trasladando la actual sin anidarla. El enlace de marca lleva al inicio. Reservar anchura y altura para evitar saltos. Mantener visibles las acciones más importantes sin duplicar controles enfocables a distintas resoluciones.

Planificar espacios para buscador de productos con etiqueta, selector de motocicleta con estado textual, acceso a cotización y WhatsApp. Activar solo destinos reales en sus fases y con datos confirmados. El destino comercial se obtendrá de configuración validada. No introducir enlaces ficticios ni controles sin acción.

Menú móvil mediante botón con aria-expanded y aria-controls. Cerrar con Escape y tras navegar. Restituir foco al disparador al cancelar. Si el menú es modal, aislar el fondo y contener el foco. Usar enlaces con aria-current para la navegación. Tras cambiar de página, actualizar título y foco. Resolver la adaptación por CSS con DOM coherente entre SSR y cliente.

## Admin Layout posterior

Sidebar oscura con grupos de enlaces, topbar con acceso a navegación e identidad del usuario cuando haya sesión verificada. Breadcrumbs en nav etiquetado con elemento actual y área clara para formularios, filtros y tablas. Diferenciar activo, expandido, foco, carga, error y acceso denegado. El menú colapsable conserva los nombres accesibles y pasa a panel móvil con cierre por teclado. No renderizar identidades o permisos en HTML público ni precargar datos administrativos.

## Criterios de revisión

Comprobar teclado, lector de pantalla, 320 px, zoom, objetivos táctiles, foco no oculto por barras fijas y movimiento reducido. Verificar URLs profundas, historial, fallback 404, hidratación, separación de chunks, ausencia de datos privados y variación de presupuestos. Revisar ambos temas sin introducir catálogo ni autenticación en F04.1.
