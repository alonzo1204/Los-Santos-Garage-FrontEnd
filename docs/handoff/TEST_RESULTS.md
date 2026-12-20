# Validación local · Macroprompt 03 · 19 de diciembre de 2026

| Control ejecutado desde la raíz | Resultado |
|---|---|
| npm ci --engine-strict | Correcto. 505 paquetes instalados, 0 vulnerabilidades informadas y advertencia de obsolescencia de dts-resolver 3.0.0 |
| npm ls | Árbol válido |
| npm run lint y npm run format:check | Correctos tras ajustar globals de Node y corregir la cadena SVG de una prueba |
| npm test -- --watch=false | 54 aprobadas en 9 archivos, incluidas pruebas contractuales con HttpTestingController |
| npm run build | Correcto, sin subir presupuestos. Inicial 336.18 kB, estimación 93.15 kB, CSS global 12.20 kB. Diferencias de +0.39, +0.05 y 0 kB frente al corte anterior |
| npm run test:smoke | 7 aprobadas sobre SSR compilado |
| node tests/catalog-read.mjs | Correcto contra la API local en 3000. Solo GET |
| node tests/local-catalog.mjs | Correcto. Servidor Angular temporal en 4282, SSR, decodificación WebP y Chromium. Sin error de hidratación detectado |
| git diff --check y git status | Revisados en main. Advertencias de conversión LF/CRLF de Git en Windows, sin errores de espacios |

## Alcance real

101 identificadores únicos DEMO en seis páginas. Destacados 20, categorías 36 y una marca. Se probaron búsqueda por SKU, marca, categoría, precios, PEN y USD, detalle, WebP, tres intervalos y dos relacionados. La consulta de variante incluye el producto de referencia en 2025 y lo excluye en 2023. Un slug inexistente y los ocho esperados como borradores devolvieron 404. La copia local de familias contenía más filas que las importadas. La comprobación se ajustó a las familias visibles F10–F45 según la regla de la muestra. Esta evidencia pública no verifica el estado interno de PostgreSQL.

Primer pintado con contenido de una ejecución local de desarrollo en Chromium, sin simulación de red. Inicio 872 ms, catálogo 384 ms, detalle 220 ms. No son Core Web Vitals de campo. Se corrigió NG0913 priorizando la primera fila del catálogo. Se redujo el bloque de categorías de portada tras la inspección visual.

## Evidencia contractual y visual

Playwright utiliza SSR, fixtures interceptadas, axe y siete anchos entre 320 y 1920. Se comprueban, entre otros, teclado, movimiento reducido, tamaño de texto al 200 % en portada, estados sin datos, aislamiento del editor, rutas inexistentes, cotización y permisos. Sin certificación WCAG. Las pruebas iniciales del CMS requerían una etiqueta explícita en el selector. La prueba de imágenes agotó el tiempo en una pasada y se reforzaron las esperas de diálogo y las verificaciones de metadatos.

Se generaron 41 PNG en .angular/review/macro03 y un índice local index.html. dev identifica lecturas de la API de desarrollo. qa identifica pruebas del portal y previews. Las capturas administrativas usan respuestas simuladas. Se inspeccionaron composiciones de escritorio y móvil, detalles, CTA, dashboard, imágenes, editor y comparador.

No se hicieron escrituras persistentes, pruebas reales de Firebase, cambios de permisos, operaciones de publicación ni envíos por WhatsApp. La CI remota aprobada corresponde únicamente al SHA de partida.

## Resultado final

npm run test:e2e concluyó con 44 de 44 aprobadas en Chromium, incluida la comprobación de ampliación, 503, reintento explícito, PATCH con solo altText y aviso cleanupPending. Se repitieron lint y format:check tras el último cambio de pruebas. Total de la suite local, 105 aprobadas (54 + 7 + 44). Los dos controles de lectura real se contabilizan aparte.
