# Validación local · 19 de diciembre de 2026

Node 24.19.0, npm 11.17.0 y Angular 22.3.4 en Windows. Se usó npm.cmd. La [CI de F04.1](https://github.com/alonzo1204/Los-Santos-Garage-FrontEnd/actions/runs/50418169287) corresponde al commit base, no a los cambios sin publicar.

| Control ejecutado | Resultado |
|---|---|
| npm ci --engine-strict | Instalación correcta después de liberar esbuild deteniendo temporalmente los dos servidores previos. 503 instalados y 0 vulnerabilidades reportadas. Advertencia de obsolescencia transitiva de dts-resolver |
| npm ls | Correcto. 31 dependencias directas. Sin cambios en package.json ni package-lock.json |
| npm run lint | Correcto |
| npm run format:check | Correcto |
| npm test -- --watch=false | 39 de 39 en 7 archivos Vitest. Incluye pruebas unitarias e integración Angular con HttpTestingController, router y componentes |
| npm run build | Correcto. 0 rutas prerenderizadas. Presupuestos intactos |
| npm run test:smoke | 6 de 6 con handler compilado. SSR, rutas profundas CSR sin estado ni caché, noindex, 404, hosts y arranque inválido |
| npm run test:e2e | 24 de 24 en Chromium. 18 del administrador con API interceptada y 6 de navegación, portal y showcase. Aviso no bloqueante de NO_COLOR y FORCE_COLOR |
| Arranque manual | Se restauraron los servidores previos sin proxy en localhost 4200 y 49327. GET /admin/login devolvió 200 en ambos desde el entorno local. La conexión desde el sandbox no estaba disponible |
| git diff --check y git status | Revisados en main. Sin errores de espacios. Avisos de conversión LF a CRLF en Windows y cambios locales de esta entrega |

La compilación inicial detectó tipos incompatibles en un flujo RxJS. Se explicitó el contexto observable. ESLint detectó etiquetas y foco, corregidos sin excepciones. La primera ejecución E2E administrativa encontró contraste insuficiente y una expectativa errónea de menú para products.read. Se corrigieron el color, los iconos y la comprobación de ambos destinos autorizados. Las últimas ejecuciones incluyeron expiración, cambios parciales, limpieza jerárquica y restricciones de revisión.

| Producción | F04.1 | Actual | Diferencia |
|---|---|---|---|
| Inicial | 279,57 kB | 333,99 kB | +54,42 kB |
| Transferencia estimada | 76,83 kB | 91,74 kB | +14,91 kB |
| CSS global | 9,92 kB | 9,91 kB | −0,01 kB |

El catálogo diferido mide 47,87 kB y el layout 9,89 kB. La prueba pública revisa la ausencia de peticiones API, firmas administrativas en el JS inicial y carga diferida al navegar. No se midieron métricas de campo. Las comprobaciones axe en login, dashboard, productos y portal no certifican accesibilidad completa.

## Alcance de la evidencia

Las pruebas usan datos sintéticos en memoria. No se ejecutaron pruebas contra backend real, escrituras persistentes, migraciones, seeders, cambios de permisos, Firebase, despliegue ni CI de estos cambios. Quedan pendientes la autenticación y autorización reales y la persistencia de cada módulo. Ver [revisión](PENDING_REVIEW.md).
