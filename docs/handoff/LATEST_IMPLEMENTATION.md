# F04.1 · Navegación pública

Áreas diferidas con loadChildren, páginas con loadComponent, outlet raíz y outlet público. Se trasladaron inicio y 404 a public/pages. PublicLayout reúne enlace de salto, cabecera, menú móvil no modal, contenido y pie. Solo Inicio está activo. Se mantiene el marcador Admin independiente y el showcase de desarrollo.

Portada provisional con Barlow Condensed, Inter, Badge, botón nativo del sistema, WebP sin cambios e ilustración original public/art/motorcycle.svg. Sin fotografías externas ni datos ficticios. Actualizados README, tres guías de arquitectura, pruebas y configuración Playwright. No se modificaron dependencias, backend o historial Git. No hubo despliegue.

---

## Historial

# F03.2 · Recursos y formularios

Se generaron tres WebP desde el PNG intacto con Sharp temporal y se añadió su publicación en angular.json. Forms 22.3.4 para Input mediante ControlValueAccessor y estado de carga en Button. Demostración reactiva local y comparación del emblema sobre dos fondos. Pruebas de integración y axe-core 4.14.1 en desarrollo. Actualizados README, stack, cuatro guías de diseño y [arquitectura futura](../architecture/LAYOUT_ARCHITECTURE.md). Sin backend, funciones comerciales, commit, push ni despliegue.

---

## Historial

# F03.1 · Identidad y componentes

Configuración PostCSS y Tailwind 4, fuentes WOFF2 locales OFL y copia estática del PNG intacto y licencias. Variables semánticas y temas en src/styles. Siete componentes standalone en src/app/shared/ui. Showcase diferido mediante reemplazo de rutas solo en desarrollo y verificación Vitest y Chromium. README, stack, pruebas y guías de diseño actualizados. Sin cambios de backend ni pantallas comerciales.

---

## Historial

# F02.2 · Estabilización

.npmrc, package.json y lockfile generado por npm establecen política estricta y Playwright. src/server.ts valida Host antes de estáticos y controla el arranque local. tests/server.mjs comparte el servidor de prueba entre smoke.test.mjs y navigation.e2e.mjs. Se actualizaron playwright.config.mjs, ESLint, exclusiones Git, CI, README, arquitectura, pruebas, stack y plan de diseño. Sin cambios comerciales, de backend, autenticación o despliegue.

---

## Historial

# F02.1 · Inicialización

Configuración manual en raíz para preservar documentación y Git. Añadidos package.json, package-lock.json, angular.json, tres tsconfig, configuración ESLint y Prettier, workflow de CI, entradas web y servidor, estilos, rutas, tres páginas mínimas y pruebas. Ajustados .gitignore para cachés y .gitattributes para LF reproducible en Windows.

SSR local con hidratación pública, CSR administrativo y 404 público. Sin prerender hasta disponer de contenido estable. Actualizados README, alcance, roadmap, arquitectura, versiones y pruebas. El lanzamiento comercial incluye F12 y la persistencia de cotización queda abierta.

---

## Historial

# F01.1 · Entrega documental

Se añadieron los 16 Markdown del [índice](../../README.md), incluido el propio README. Cubren reglas permanentes, MVP, secuencia F01–F18, cinco documentos de arquitectura, dos de integración, plan visual y cuatro informes.

Se propone una aplicación con áreas diferidas para compartir infraestructura y conservar separados los flujos privados. Se adelantó en la planificación el mínimo editorial y de disponibilidad necesario para operar el MVP. Sin cambios de código, dependencias, backend o historial Git.

## Aceptación de esta entrega

- Entorno e inventario previo registrados en [validaciones](TEST_RESULTS.md).
- Alcance y riesgos por fase con criterios verificables y dependencias explícitas.
- Stack contrastado documentalmente, arquitectura y políticas de calidad propuestas.
- Hechos observados separados de decisiones pendientes. F02 sin ejecutar.
