# Layout público · F04.1

## Composición implementada

App expone un router-outlet raíz. La ruta de desarrollo /design-system, habilitada mediante reemplazo de archivo, se evalúa antes de /admin y de la ruta vacía. loadChildren carga cada área independientemente. PublicLayout contiene el enlace de salto, PublicHeader con MobileNavigation, una sola región main con el outlet hijo y PublicFooter. El marcador administrativo define su propia región principal y el showcase usa role main. El layout público no importa Admin.

La raíz y el fallback público usan SSR, hidratación y loadComponent con título por página. El fallback devuelve HTTP 404. Admin conserva CSR, no-store y noindex. Sus subrutas no implementadas vuelven al marcador /admin. El showcase devuelve 404 en producción. No se precargan las rutas administrativas.

## Navegación y accesibilidad

src/app/public/navigation.ts distingue destinos live y planned. Solo / está activo. /catalogo, /servicios, /proyectos, /nosotros, /blog, /contacto y /cotizacion carecen de páginas y devuelven 404. Activar cada entrada cuando exista un destino verificado y probar URL directa, título, retorno, foco y estado de enlace. No crear elementos vacíos para simular regiones.

El encabezado y el pie reutilizan los destinos activos con RouterLink, RouterLinkActive exacto y aria-current. El salto enfoca main con tabindex negativo. Tras navegación interna se enfoca main después del render, sin robar foco al entrar directamente. El límite md separa navegación de escritorio y móvil por CSS. El desplegable no modal usa botón nativo, aria-expanded, aria-controls y hidden. Escape devuelve foco al botón, la navegación lo cierra y Tab puede abandonarlo. No hay animaciones obligatorias ni bloqueo de foco.

## Crecimiento previsto

La portada usa una ilustración vectorial original y el emblema WebP con dimensiones reservadas. El contenido definitivo se planifica para F11. Reservar una futura fila de herramientas para búsqueda y selector, y acciones de cotización y WhatsApp solo al estar disponibles sus módulos y destino oficial. En el pie añadir grupos de servicios, contacto, ubicación, horarios, redes y legales únicamente con datos confirmados desde configuración o CMS.

## F04.2 · Admin Layout propuesto

Sidebar oscura con grupos de enlaces, topbar con acceso a navegación e identidad del usuario cuando haya sesión verificada. Breadcrumbs en nav etiquetado con elemento actual y área clara para formularios, filtros y tablas. Diferenciar activo, expandido, foco, carga, error y acceso denegado. El menú colapsable conserva los nombres accesibles y pasa a panel móvil con cierre por teclado. No renderizar identidades o permisos en HTML público ni precargar datos administrativos.

## Criterios de revisión

Comprobar teclado, lector de pantalla, 320 px, zoom, objetivos táctiles, foco no oculto por barras fijas y movimiento reducido. Verificar URLs profundas, historial, fallback 404, hidratación, separación de chunks, ausencia de datos privados y variación de presupuestos. Revisar ambos temas sin introducir catálogo ni autenticación en F04.1.
