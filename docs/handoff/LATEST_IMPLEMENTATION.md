# Implementación local · Macroprompt 03

- F11. src/app/public/pages/home, layout, navigation.ts y commerce.ts incorporan composición LSG Signature, mensaje editable, accesos por categoría, productos y marcas de API, tres pilares y accesos editoriales. El arte vectorial ocupa la portada hasta disponer de fotografía autorizada.
- F12. public.routes.ts, core/server-routes.ts y public/editorial aportan listados, categorías, búsqueda en memoria, ficha técnica, contenido estructurado, comparación accesible, relacionados, contacto y preguntas. Las rutas inexistentes conservan el 404.
- F13. preview.routes.dev.ts y preview/{cms,settings}.ts aíslan la edición transitoria. El contrato público temporal se comparte con Quote y Seo. No se agregaron permisos ni llamadas de CMS.
- Media. core/media.ts, admin/catalog/{api,catalog,editor,fields,upload}, public/store-api.ts y server.ts separan el binario privado, la entrega pública y el desarrollo. Alta secundaria y edición de metadatos separadas. Sin SDK de Storage.
- Experiencia y F16. public/card, catalog, detail, quotation, quote.ts y seo.ts conservan revalidación, mejoran jerarquía y amplían metadatos. El servidor local conserva protección de host y Admin CSR.
- Pruebas. commerce.spec.ts, public-layout.spec.ts, tests/{admin,store,public}.e2e.mjs y dos controles manuales de lectura. CI ya ejecuta los patrones de pruebas ampliados. Sin cambios en dependencias ni presupuestos.

Consultar [CMS](../architecture/CMS_ARCHITECTURE.md), [medios](../architecture/MEDIA_ARCHITECTURE.md), [arte](../design-system/LSG_SIGNATURE.md), [contratos faltantes](../api-contracts/CMS_BACKEND_REQUIREMENTS.md) y [material comercial](../COMMERCIAL_CONTENT_REQUIREMENTS.md). No se añadieron pagos, cuentas públicas, productos de prueba al bundle ni publicaciones ficticias.
