# API pública de la tienda

Revisión [c3ac0c132f24037b191e372c2e032fe27e4fadf6](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd/tree/c3ac0c132f24037b191e372c2e032fe27e4fadf6). Coincidieron GitHub main y la referencia local durante la inspección. Frontend de partida c745d2829306b9606ff6939f0f984bd70c549ed4. Evidencia estática en docs/API.md, docs/FRONTEND_API_CONTRACT.md, src/routes/index.ts, módulos products/public y motorcycles. No presupone despliegue.

La base por defecto es /api/v1/public. Todas las lecturas son GET sin JWT, credenciales ni cuerpo. P significa /products y M significa /motorcycles. Los tipos públicos están en src/app/public/models.ts. Page devuelve success, data y pagination con page, limit, total, totalPages, hasNextPage y hasPreviousPage. Success contiene success y data.

| Ruta | Respuesta | Parámetros y consumidor |
|---|---|---|
| P | Page de Card | Filtros completos, catálogo y sugerencias |
| P/featured | Page de Card | Mismos filtros sin isFeatured=false. Portada con límite 4 |
| P/categories y P/brands | Page de Reference | page, limit. Solo opciones con productos visibles. Portada toma ocho categorías y marcas de la primera página y el catálogo recorre las páginas |
| P/:slug | Success de Detail | Sin parámetros. Detalle y revalidación de cotización |
| P/by-slug/:slug | Success de Detail | Alias para featured, categories y brands |
| P/:slug/compatibilities | Page de Fit | page, limit y filtros de moto. Verificación y ficha paginada |
| P/:slug/related | Page de Card | page y limit hasta 12. Se solicitan 4 |
| M/{brands,models,generations,variants} | Page de nodo de moto | page, limit hasta 100 y padre brandId, modelId o generationId. Solo activos |
| M/{recurso}/:id | Success de nodo | Recuperación de identificadores y verificación de relaciones |
| /media/{uuid}.webp | WebP | Ruta pública cuando el DTO entregue ese medio. demo-images solo corresponde a desarrollo |

## Búsqueda y filtros

El contrato de productos limita page a 1–10000 y limit a 1–50. La interfaz solicita 12 resultados y 5 sugerencias. search acepta 2–100 caracteres y busca título, nombre técnico, SKU y coincidencia exacta normalizada de OEM o MPN. No expone estos identificadores ni promete tolerancia a errores. Marca y categoría se filtran con brandId y categoryId. También se admiten productType, availability, compatibilityType, onSale, isFeatured, currency, minPrice y maxPrice. Los rangos y el orden por precio requieren moneda. sortBy admite commercial, newest, name, relevance con búsqueda, price_asc y price_desc. La URL conserva los filtros y la página.

Los filtros motorcycleBrandId, motorcycleModelId, generationId, variantId y year identifican la rama activa. El selector envía variantId y año opcional. El servidor calcula la intersección inclusiva de años y decide los ajustes. includeUniversal añade universales. Sin evidencia no se concluye incompatibilidad. La ficha incluye hasta 20 intervalos, por eso se consulta también la colección paginada. Solo VERIFIED permite indicar DIRECT o REQUIRES_MODIFICATION. No existe un dictamen negativo público inequívoco.

## Límites y evidencia

400 solicita corregir filtros. 403 requiere revisar el entorno. 404 de ficha corresponde a producto ausente o invisible y se devuelve como HTTP 404 en SSR. 429 indica espera. Errores de transporte o servicio presentan avisos y permiten reintento. No se descargan datos privados para completar resultados. La página de cotización no requiere registro ni reserva stock.

GET reales en desarrollo por 3000 con 101 publicaciones demo, 20 destacadas, 36 categorías, una marca, paginación, filtros, detalle, intervalos, relacionados y WebP. Ocho slugs esperados como borradores dieron 404. /demo-images/lsg-demo-*.webp se admite únicamente en desarrollo. La versión de producción debe apuntar a una base sin muestras. Los contenidos editoriales carecen de contrato público.
