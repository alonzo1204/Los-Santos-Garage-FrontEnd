# Última entrega · Portal comercial

- src/app/public/public.routes.ts y navigation.ts activan Inicio, Catálogo, detalle por slug y Cotización. layout/header y layout/public-layout contienen buscador, menús, accesos rápidos, modal de moto y resumen de selección.
- pages/home y shop.css usan la identidad LSG, logo WebP y vector original, secciones de catálogo y los pilares Garage, Store y Performance. No hay inventario de demostración en producción.
- models.ts, store-api.ts, bike-picker.ts, card.ts y catalog/ cubren contratos de lectura, filtro por URL, jerarquía de moto, precio y disponibilidad. Los filtros móviles usan diálogo y las esperas usan MatProgressBar con tokens del proyecto.
- detail/ y seo.ts implementan galería, ampliación, ficha técnica, compatibilidades, relacionados, metadatos y consulta directa con actualización previa.
- quote.ts y quotation/ mantienen una cotización anónima, subtotales por moneda y revalidación por id y slug. Ver [diseño](../architecture/QUOTATION_ARCHITECTURE.md).
- src/main.server.ts, src/server.ts, src/app/core/server-routes.ts y angular.json alinean API de lectura, proxy local, rutas SSR y 404. src/styles.css carga estilos públicos delimitados por host. Admin conserva su autenticación y recibe ajustes visuales en layout/controls.css.
- package.json y package-lock.json incorporan Angular Material y CDK 22.3.4. No hay imports globales de Material. El resto de controles usa HTML nativo y componentes existentes.
- store.spec.ts, public-layout.spec.ts y tests/smoke.test.mjs y tests/{navigation,public,store}.e2e.mjs verifican comportamiento, SSR y aislamientos. Se conservaron las pruebas administrativas.
- README, roadmap, documentos de arquitectura, diseño, integración y los cuatro informes están actualizados. Nuevas guías de [contrato](../api-contracts/PUBLIC_MATRIX.md), [experiencia](../design-system/COMMERCIAL_UX_GUIDELINES.md) y [cotización](../architecture/QUOTATION_ARCHITECTURE.md).

## Capturas locales

En .angular/review se guardaron store-qa-inicio-{375,1440}.png, store-qa-catalogo-{375,1440}.png, store-qa-detalle-{375,1440}.png, store-qa-selector.png, store-qa-filtros.png, store-qa-cotizacion.png, login.png y dashboard.png. Las capturas proceden de pruebas, quedan fuera de Git y del bundle. Se revisaron visualmente inicio móvil y escritorio, catálogo y galería móviles, filtros y cotización. Se ajustaron separación de precios y cabecera y posición de acciones en filtros.
