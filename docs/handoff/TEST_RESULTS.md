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
