# Pruebas locales · Macroprompt 02

Windows, Node 24.19.0, npm 11.17.0, Angular 22.3.4, TypeScript 6.0.3, Vitest 4.1.12 y Playwright 1.61.1. Se usó npm.cmd. La [CI verde](https://github.com/alonzo1204/Los-Santos-Garage-FrontEnd/actions/runs/50504519141) corresponde a la base de esta entrega. Sin ejecución remota de los cambios locales.

| Control | Resultado observado |
|---|---|
| npm view de Material y CDK | Ramas 22 y peers compatibles. Instalación exacta 22.3.4 con --engine-strict |
| npm ci --engine-strict | Correcto. 505 paquetes instalados, 512 auditados y cero vulnerabilidades reportadas. Aviso transitivo dts-resolver |
| npm ls | Correcto. Material y CDK coinciden con Angular 22.3.4 |
| npm run lint | Correcto |
| npm run format:check | Correcto |
| npm test -- --watch=false | 49 de 49 en 8 archivos con pruebas unitarias, componentes, router y HttpTestingController |
| npm run build | Correcto. Presupuestos sin cambios |
| npm run test:smoke | 7 de 7, incluye configuración efectiva de desarrollo, SSR, 404, hosts y Admin CSR sin caché ni indexación |
| npm run test:e2e | 33 de 33 en Chromium. 18 administrativos, 6 del portal y showcase previos y 9 comerciales. Aviso de NO_COLOR y FORCE_COLOR sin impacto observado |
| git diff --check y git status | Sin errores de espacios. Rama main y cambios locales de la entrega. Avisos de conversión de finales de línea de Windows |

Total de 89 pruebas automatizadas aprobadas en la ejecución final. Los servidores de prueba usan loopback y terminan al completar la suite. El frontend se probó compilado y en desarrollo. El contrato comercial se simuló mediante servidor efímero y Playwright. Se probó composición a 320, 375, 390, 768, 1024, 1440 y 1920 px. Se ejecutaron comprobaciones axe, teclado, foco, movimiento reducido, zoom de texto en portada y capturas. No se certifican WCAG, lectores de pantalla ni navegadores distintos de Chromium.

## Rendimiento

| Métrica del build | Base recompilada | Actual | Cambio |
|---|---|---|---|
| Inicial | 333,99 kB | 335,79 kB | +1,80 kB |
| Transferencia estimada | 91,74 kB | 93,10 kB | +1,36 kB |
| CSS global | 9,91 kB | 12,20 kB | +2,29 kB |

LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1 son objetivos pendientes de medición en condiciones representativas.

## Correcciones y límites

Se unificaron las opciones de Angular para conservar el proxy y el destino de desarrollo en una sola clave. Una prueba lee angular.json y proxy.conf.json para prevenir regresiones. Se corrigió el tipo de ServerRoute y se sustituyó append por appendChild para SSR. Se ajustaron el nombre accesible de la cotización, Escape del buscador y pruebas de teclado con nuevos destinos. Una ejecución previa agotó el tiempo en el resumen móvil. Se sincronizó la prueba con apertura y cierre efectivos del diálogo y se comprobó la edición de cantidades. La ejecución completa posterior no registró fallos.

Las consultas GET reales al backend local no establecieron conexión. No se realizaron operaciones de escritura, migraciones, cambios de permisos, envíos reales por WhatsApp ni pruebas persistentes contra el backend. Los datos sintéticos y el número de prueba solo se usan en tests.
