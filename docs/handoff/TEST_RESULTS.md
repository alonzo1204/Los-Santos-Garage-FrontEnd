# F04.1 · Windows local · 18-12-2026

| Comando | Resultado |
|---|---|
| npm ci --engine-strict y npm ls | 503 paquetes añadidos, 510 auditados, 0 vulnerabilidades reportadas, 31 dependencias directas. Persiste aviso de dts-resolver |
| npm run lint y npm run format:check | Aprobados |
| npm test -- --watch=false | 19/19 en 4 archivos. Nuevas pruebas de composición, navegación, Escape y separación |
| npm run build | 279,57 kB iniciales (+21,38), 76,83 kB estimados (+5,67), CSS 9,92 kB (+0,09). Principal 269,64 kB. Public routes 11,03 kB y Home 3,50 kB diferidos. Presupuestos sin cambios |
| npm run test:smoke | 5/5 con SSR, Admin CSR sin caché ni indexación, 404, validación de hosts y arranque |
| npm run test:e2e | 6/6 Chromium. Hidratación, foco, teclado, menú y navegación, título, rutas, WebP, formularios y showcase. axe-core sin infracciones en las reglas evaluadas del menú abierto a 320 y escritorio a 1440. Sin NG0913. Texto 100 y 200 % en 320, 375, 768, 1024 y 1440 sin desbordamiento horizontal de página |
| git diff --check y git status | Sin errores de espacios. Cambios locales sin commit y avisos de conversión LF/CRLF |

La primera suite detectó una referencia al componente Button en vez del elemento nativo al devolver foco. Se solicitó ElementRef explícitamente. El título inclinado excedía su caja interna sin ensanchar la página y se reservó margen. La caché Vite compartida generó EPERM y HTTP 504 en desarrollo. Se aisló la preoptimización de Playwright y se repitieron los controles. Servidores restaurados y verificados en localhost:4200 y 49327, el segundo sin prebundle. Advertencia de colores del runner.

En producción local la raíz solicitó JS principal, public-routes y home-page, sin los dos chunks de Admin. /admin cargó sus dos chunks separados. Se verificaron siete URL planificadas con respuesta 404. El showcase devuelve 404 en producción. Recursos aparte del inicial: ilustración de 6479 bytes, logo de 10 764 bytes en la visita medida y fuentes de 70 812 bytes. PNG original intacto. Las capturas no están en dist. Sin certificación WCAG ni ejecución remota F04.1.

---

## Historial

# F03.2 · Windows local · 18-12-2026

Se detuvo ng serve para liberar esbuild y se restauró en localhost:4200 con HTTP 200 en /design-system. El hash SHA-256 del PNG antes y después fue 3E753924140CB9399E3D06CFA47ECB48D1665054AB92CDF0F8A354009329D721. [Comparación WebP](../design-system/BRAND_GUIDELINES.md).

| Control | Resultado |
|---|---|
| npm ci --engine-strict y npm ls | 503 paquetes añadidos, 510 auditados, 0 vulnerabilidades reportadas, 31 directas. Persiste aviso dts-resolver |
| npm run lint y npm run format:check | Correctos |
| npm test -- --watch=false | 15/15. Primer fallo de reset HTML con valor inicial no vacío. Se reconcilió el DOM tras renderizar y se verificó también en Chromium |
| npm run build | Inicial 258,19 kB (+0,23), transferencia 71,16 kB (+0,02), CSS 9,83 kB (+0,22). JS principal 248,36 kB. Fuentes 70 812 bytes y WebP de 10 764, 20 664 y 51 922 bytes aparte |
| npm run test:smoke | 5/5, incluidos SSR, CSR, 404 y hosts |
| npm run test:e2e | Chromium 4/4. Hidratación, integridad de PNG y WebP, sin NG0913 ni petición del PNG en showcase. Ruta 404 y sin identificadores de demostración en producción. Teclado, hover, active, carga, reset, errores, disabled, contraste, reduced motion, 320/768/1280 px, texto al 200 % con ancho 640 px. axe-core sin infracciones en las reglas WCAG A y AA seleccionadas para los dos temas iniciales |
| git diff --check y git status | Sin errores de espacios. Avisos de finales de línea Windows. Cambios sin commit |

El runner avisó de NO_COLOR y FORCE_COLOR simultáneos. Sin CI remota de F03.2 ni auditoría manual completa. No se certifica conformidad WCAG.

---

## Historial

# F03.1 · Windows local · 18-12-2026

Node 24.19.0, npm 11.17.0 y Angular 22.3.4. Se detuvo ng serve para liberar esbuild y se restauró en localhost:4200. Instalación npm con versiones exactas y --package-lock-only. npm ci --engine-strict terminó con 501 paquetes añadidos, 508 auditados y cero vulnerabilidades reportadas. Una consulta prematura de npm ls durante ci marcó common incompleto. Repetida al terminar, 29 directas correctas. npm approve-scripts --allow-scripts-pending sin pendientes. Persiste deprecación transitiva dts-resolver.

| Control | Resultado local |
|---|---|
| npm run lint y npm run format:check | Aprobados |
| npm test -- --watch=false | 10/10 entre navegación y componentes |
| npm run build | 257,96 kB y 71,14 kB estimados, +9,65 y +2,84 frente a F02. CSS global 9,61 kB, main 248,36 kB. Sin coincidencias del showcase en JS de navegador o servidor. WOFF2 externos al bundle inicial de 48 368 y 22 444 bytes |
| npm run test:smoke | 5/5 SSR, CSR, 404, Host y configuración |
| npm run test:e2e | Chromium 3/3. Hidratación, navegación, marca idéntica en desarrollo y SSR, showcase 404 en producción. Dos temas a 320, 768 y 1280 px, controles de al menos 44 px de alto, contraste, teclado, disabled, error, foco y movimiento reducido |
| git diff --check y git status | Sin errores de espacios. Archivos locales pendientes de revisión, incluidos los nuevos y el PNG original |

El primer E2E detectó desbordamiento a 640 px con tamaño raíz de texto al 200 %. Se eliminó la cuadrícula fija de cinco columnas y se repitió la suite completa con éxito. No equivale a zoom nativo. Verificación adicional de glifos mediante Chromium y ratios en [tokens](../design-system/DESIGN_TOKENS.md). Aviso NG0913 por dimensiones del original en la demo y NO_COLOR del runner. No se ejecutó CI remota F03.1.

---

## Historial

# F02.2 · Windows local · 18-12-2026

Node 24.19.0, npm 11.17.0. Git main limpio al inicio. npm install --save-dev --save-exact @playwright/test@1.66.1 --package-lock-only generó el lockfile. npm ci --engine-strict falló primero con EPERM en esbuild.exe por ng serve. Tras detenerlo se instalaron 487 paquetes, 488 auditados y 0 vulnerabilidades reportadas. Se restauró localhost:4200 con HTTP 200.

| Comando | Evidencia final |
|---|---|
| npm ls | 24 directas sin conflictos. npm approve-scripts --allow-scripts-pending sin pendientes |
| npm run lint y npm run format:check | Correctos tras declarar los globals del navegador en la prueba |
| npm test -- --watch=false | 3/3 Vitest |
| npm run build | 248,31 kB iniciales, transferencia estimada 68,30 kB, diferencia 0 en ambas. Límites intactos 500/750 y 6/10 kB. server.mjs 992,00 kB frente a 991,64 por validaciones de servidor |
| npm run test:smoke | 5/5. Inicio 200 con h1, Admin 200 vacío con no-store y noindex, 404, Host ajeno 400 y arranque inválido. El proceso inicialmente devolvía 0 al lanzar error. Se corrigió y verificó código 1 con HOST ajeno y PORT 0, 65536 y 1e3 |
| playwright install chromium --only-shell y npm run test:e2e | Chromium 161.0.8219.4, 1/1, hidratación y navegación sin errores inesperados. Aviso del runner por NO_COLOR y FORCE_COLOR simultáneos |
| git diff --check y git status | Sin errores de espacios. Cambios locales sin commit. Avisos LF/CRLF de Git en Windows |

Persiste deprecación transitiva de dts-resolver 3.0.0. No se ejecutó la nueva CI remota ni la matriz completa de navegadores.

---

## Historial

# F02.1 · 18-12-2026

Inicio en main...origin/main limpio. Node 24.19.0 y npm 11.17.0. Tras EACCES de npm view se consultaron engines y peers directamente en registry.npmjs.org con acceso autorizado.

| Control | Resultado |
|---|---|
| npm install --package-lock-only --engine-strict --no-audit y npm ci --engine-strict | Correctos, auditoría de ci con 0 vulnerabilidades. Advertencia de dts-resolver 3.0.0 obsoleto y scripts sin política explícita de @parcel/watcher, esbuild, lmdb y msgpackr-extract |
| npm ls | 23 dependencias directas resueltas sin errores |
| npm run lint y npm run format:check | Correctos |
| npm test -- --watch=false | Vitest 3/3 en un archivo |
| npm run build | Cliente y servidor compilados, 248,31 kB iniciales, 68,30 kB de transferencia estimada. Tres páginas diferidas, cero rutas estáticas |
| ng serve --host 127.0.0.1 --port 4217 | HTTP 200 con encabezado de inicio |
| node dist/lsg/server/server.mjs con PORT=4198 | Inicio 200 con h1 y marcas de hidratación, /admin 200 sin h1 con no-store y noindex, /missing 404 con h1. Servidores detenidos |

El sandbox denegó lectura superior a esbuild y HTTP local. Se repitieron los controles con permisos autorizados. El servidor devolvió 400 por host no permitido. Tras limitar allowedHosts a los dos hosts locales se repitieron lint, formato, tests, build y HTTP satisfactoriamente. Revisados git diff y git status. Sin ejecución remota de Actions, navegador real, E2E, API ni despliegue.

---

## Historial

# Validaciones F01.1 · 18-12-2026

- Get-Location, Get-ChildItem -Force, git rev-parse --show-toplevel y git ls-files confirmaron Los-Santos-Garage-FrontEnd inicializado. git status --short inicialmente limpio y git remote -v sin remotos. Solo .gitattributes y .gitignore versionados, ambos leídos. AGENTS.md y README.md ausentes en disco.
- node -v devolvió v24.19.0, npm.cmd -v 11.17.0 y git --version 2.55.0.windows.3.
- Inspección estática del backend vecino. Git rechazó rev-parse y status por propiedad distinta. Lectura directa de fuentes y reporte local, sin alterar configuración. Ninguna petición a la API.
- Compatibilidad documental según [stack](../architecture/TECH_STACK.md). Sin instalación, ng new, resolución de peers, build, lint, pruebas unitarias, E2E ni mediciones de rendimiento o accesibilidad. No existe workspace Angular.
- PowerShell comprobó 16 archivos Markdown, 24 enlaces locales existentes y las 18 fases F01–F18. git diff --exit-code HEAD sin diferencias en archivos versionados y git status --short -uall mostró únicamente los 16 documentos nuevos. No se validaron automáticamente enlaces externos.
