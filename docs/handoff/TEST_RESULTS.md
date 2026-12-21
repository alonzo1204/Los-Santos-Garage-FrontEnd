# Validación local · Macroprompt 04 · 21 de diciembre de 2026

Frontend main 9315a0454ae03be9879b607b56a13e2aea63f31d. Backend main 17be3e53e781daeb8871fb4e6b21e5812a58c07f. La [CI 50557080417](https://github.com/alonzo1204/Los-Santos-Garage-FrontEnd/actions/runs/50557080417) confirmó la base. Los cambios locales no se han publicado.

## Controles de calidad

| Control | Resultado |
|---|---|
| npm ci --engine-strict | Correcto durante la implementación del 04 tras repetir la instalación. Sin cambios posteriores en dependencias. No se reinstaló en la revisión del día 21 |
| npm ls | Correcto en la revisión final |
| npm run lint y npm run format:check | Correctos |
| npm test -- --watch=false | 59 aprobadas en 10 archivos, incluidas pruebas contractuales con HttpTestingController |
| npm run build | Compilación de producción correcta con SSR |
| npm run test:smoke | 7 aprobadas |
| npm run test:e2e | 52 aprobadas en Chromium, incluida la vista comercial bajo demanda y la vuelta a los filtros |
| node tests/catalog-read.mjs | Correcto en el cierre, solo GET a 127.0.0.1 en el puerto 3000 |
| node tests/local-catalog.mjs | Correcto durante la implementación del 04, servidor temporal en 4282 y Chromium |
| git diff --check y git status | Se retiró una línea en blanco al final de LATEST_IMPLEMENTATION.md. Sin errores de espacios ni cambios preparados para commit |

## Integración y límites

La lectura local recorrió 10 páginas con 196 identificadores únicos, todos DEMO. El servidor informó 40 destacados, 60 categorías y una marca. Se comprobaron PEN y USD, búsqueda por SKU, filtros de marca y categoría, ficha de referencia, tres intervalos, tres relacionados, imagen WebP y 404. La misma variante incluyó la referencia en 2025 y la excluyó en 2023. Dieciséis slugs esperados como borradores según el conjunto de desarrollo no aparecieron en el listado y respondieron 404. Esto no verifica internamente el estado de cada fila de PostgreSQL.

Las pruebas privadas usan respuestas simuladas, incluidas sesión, permisos, indicadores, disponibilidad y carga de archivos. Las curvas QA se crean dentro de Playwright. Se verificó la exclusión del laboratorio de la versión productiva. Sin modificaciones del backend, operaciones de base de datos, importaciones, altas reales, activación de Firebase, publicación, reservas ni envío de mensajes.

## Rendimiento y experiencia

Total de la suite, 118 pruebas aprobadas (59 + 7 + 52). Las lecturas contra el backend se contabilizan aparte. Build inicial de 344.36 kB, transferencia estimada de 94.66 kB y CSS global de 12.24 kB. Variaciones frente a la base de +8.18, +1.51 y +0.04 kB respectivamente. No se ampliaron los presupuestos.

En una ejecución de desarrollo de tests/local-catalog.mjs, el primer pintado con contenido en Chromium fue de 1084 ms en inicio, 480 ms en catálogo y 620 ms en detalle. Estos tiempos locales de FCP no acreditan objetivos de LCP, INP o CLS.

Se verificaron en Chromium los anchos de 320, 375, 390, 768, 1024, 1440 y 1920 px, navegación por teclado, accesibilidad automatizada con axe, movimiento reducido y tamaño de texto ampliado en portada. Firefox y WebKit no se ejecutaron. No equivale a certificación WCAG. El índice .angular/review/macro04/index.html referencia 57 PNG locales, 6 de desarrollo con API, 27 del portal de pruebas, 12 administrativos simulados y 12 de previews. Los archivos están ignorados por Git.

## Incidencias

Una instalación incompleta impidió encontrar el builder de Angular. Se repitió npm ci --engine-strict y se verificó npm ls. El servidor de prueba coincidió con una edición parcial de QuotePage y agotó el tiempo de arranque. Se completaron los campos de la consulta adicional y se repitieron compilación y pruebas. La inspección visual motivó ajustes al espacio de las acciones de portada, la etiqueta técnica en móvil y el foco inicial del editor de producto.
