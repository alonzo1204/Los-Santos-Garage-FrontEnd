# Matriz de integración administrativa · 19 de diciembre de 2026

Fuente de verdad [backend 17be3e53e781daeb8871fb4e6b21e5812a58c07f](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd/tree/17be3e53e781daeb8871fb4e6b21e5812a58c07f/src). Coincidieron main remoto y la referencia local durante la inspección. Revisar de nuevo antes de integrar, especialmente src/routes/index.ts, middlewares de autenticación, permisos y CSRF, y los routers, controllers, esquemas y servicios de auth, health, motorcycles y products. Todas las operaciones siguientes existen en código. Su disponibilidad en un servidor y la asignación de permisos siguen sin verificar.

## Convenciones

Base /api/v1. M = /admin/motorcycles, P = /admin/products, C = P/:productId. Los identificadores son UUID. Los tipos locales están en src/app/admin/catalog/api.ts y los campos permitidos por recurso en fields.ts. R es el recurso indicado por fila. Result<R> contiene success y data. Page<R> incluye data como arreglo y pagination con page, limit, total, totalPages, hasNextPage y hasPreviousPage. Lista usa GET sin cuerpo, page desde 1 y limit 20 (máximo 100). Detalle usa GET /:id. Alta usa POST en colección. Edición usa PATCH /:id con campos modificados. Salvo indicación expresa, detalle, alta y edición devuelven Result<R>. Las acciones vuelven a consultar la colección. No existe transacción común entre secciones.

| Método y ruta | Entrada | Respuesta | Permiso o protección |
|---|---|---|---|
| POST /auth/login | email, password | Result de accessToken, tokenType Bearer, expiresIn en segundos, user con role y permissions | Origen permitido, X-LSG-Client admin |
| POST /auth/refresh | objeto vacío, cookie | Igual que login, cookie rotada | CSRF, cookie HttpOnly |
| POST /auth/logout | objeto vacío, cookie | success y mensaje | CSRF |
| GET /auth/me | Bearer | Result de perfil | Autenticado. Disponible, el cliente usa el perfil de login y refresh |
| GET /health/ready | sin cuerpo | success, data.status y database | Público. El dashboard requiere dashboard.read |

## Motocicletas

Los cinco recursos admiten lista y detalle con motorcycles.read. Alta, edición y DELETE /:id lógico requieren motorcycles.manage. Reactivar mediante PATCH /:id con isActive. Todos tienen name, description e isActive. Filtros base search e isActive. El servicio decide duplicados y dependencias. Sin sortBy.

| Ruta | Datos adicionales de R | Filtros adicionales |
|---|---|---|
| M/brands | countryCode, logoUrl, websiteUrl, isFeatured, sortOrder | featured |
| M/segments | Ninguno | Ninguno |
| M/models | brandId fijo, segmentId, imageUrl | brandId, segmentId |
| M/generations | modelId fijo, manufacturerCode, yearFrom, yearTo, imageUrl | brandId, segmentId, modelId, year |
| M/variants | generationId fijo, años, manufacturerCode, engineCode, displacementCc, cylinderCount, fuelType, transmissionType, hasAbs, market, specifications, imageUrl | anteriores, generationId, minCc, maxCc, market |

## Productos y fichas comerciales

| Ruta | Lecturas y permisos | Alta y edición | Filtros de lista |
|---|---|---|---|
| P | lista y detalle products.read | products.create y products.update. SKU, name, categoryId, brandId, productType, compatibilityType, condition, unitOfMeasure, description, internalNotes, weightGrams y dimensiones lengthMm, widthMm, heightMm. isActive solo al crear | search, isActive, brandId, categoryId, productType, compatibilityType, condition, unitOfMeasure, sortBy |
| P/brands | lista y detalle products.read | products.create y products.update. name, countryCode, logoUrl, websiteUrl, description, isActive | search, isActive, sortBy |
| P/categories | lista y detalle categories.read | categories.manage. name, parentId, description, imageUrl, sortOrder, isActive | search, isActive, parentId UUID o root, sortBy |
| P/listings | lista y detalle listings.read | listings.create y listings.update. productId fijo, title, shortDescription, description, currency, regularPrice, salePrice, priceOnRequest, availability, isFeatured, sortOrder, seoTitle, seoDescription | productId, search, status, currency, availability, isFeatured, sortBy |

PATCH /:id/status con isActive cambia estado de producto (products.update al activar y products.delete al desactivar), marca (products.update) o categoría (categories.manage). DELETE P/:id también desactiva y queda fuera del flujo habitual. La colección P no trae imagen principal ni estado de publicación. Consultarlos en sus secciones evita peticiones por fila. No inferir publicación de isActive.

PATCH P/listings/:id/status recibe action. PUBLISH y UNPUBLISH requieren listings.publish. ARCHIVE y RESTORE requieren listings.archive. El servidor valida las transiciones, los precios positivos en cadenas decimales y sus relaciones. priceOnRequest implica ambos precios nulos. Se muestran status y publishedAt recibidos.

## Recursos del producto

GET colección con products.read. Solo identifiers ofrece detalle adicional. POST con products.create. PATCH /:id con products.update. DELETE /:id físico con products.delete, confirmar y recargar sin depender del cuerpo de respuesta. Los filtros adicionales se enumeran abajo.

| Ruta | Datos | Filtros |
|---|---|---|
| C/identifiers | identifierType OEM, MPN, UPC, EAN, BARCODE o ALTERNATIVE, value, manufacturer, isPrimary. SKU pertenece a P | search, identifierType, isPrimary, sortBy |
| C/images | url, storagePath, altText, sortOrder. En alta isActive e isPrimary, principal también exige products.update | Solo paginación |
| C/attributes | attributeKey, label, value JSON no nulo, unit, sortOrder, isPublic | Solo paginación |
| C/compatibilities | variantId fijo, yearFrom, yearTo, fitmentType, sourceReference, notes, isActive solo al crear | variantId, fitmentType, verificationStatus, isActive |

PATCH C/images/:id/primary con isPrimary exige products.update. PATCH C/images/:id/status y PATCH C/compatibilities/:id/status con isActive exigen products.update al activar o products.delete al desactivar. PATCH C/compatibilities/:id/verification con verificationStatus exige products.update **y** motorcycles.manage. El cliente edita sourceReference por separado. Los seis métodos de compatibilidades se completan con lista, alta, edición y eliminación.

La revisión distingue PENDING, VERIFIED y REJECTED. Cambios de rango, ajuste o fuente reinician revisión. Las notas la mantienen. UNIVERSAL impide altas, reactivaciones y cambios técnicos. Para verificar se necesita SPECIFIC activo y vínculo activo. El servidor decide conflictos de años, relaciones, dictámenes opuestos y trazabilidad. Releer tras éxito.

## Errores comunes y límites

400 y 422 muestran validación por campo si existe. 401 renueva como máximo una vez por petición privada y solo repite automáticamente GET. 403 deniega sin renovar. 404 indica recurso ausente. 409 presenta el mensaje de negocio. 413 y 429 informan tamaño o espera. 500, 503, fallos de transporte y respuestas inválidas no exponen detalles internos. Tras un fallo ambiguo de escritura verificar la lista antes de reenviar. No hay claves de idempotencia confirmadas. La UI no sustituye autorización, normalización ni restricciones de base de datos.

En la revisión anterior, la inspección comenzó en 324526f834b62398210e1572288597a589f5a994. La [comparación de revisiones](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd/compare/324526f834b62398210e1572288597a589f5a994...f3592c2e834fdfc755619a52752d4c20a9a7bc35) mostró un commit adicional con /public/products y sus contratos de lectura. No cambió ninguna operación administrativa. Verificar permisos comerciales de listings por separado.

## Ampliación de imágenes

POST C/images/upload?ext=png requiere products.create y bytes originales con Content-Type adecuado para jpg/jpeg, png, webp o avif. Máximo 5 MiB y 16 millones de píxeles, estática. Respuesta 201 secundaria. 503 por Storage no disponible. PATCH administrado omite url y storagePath. DELETE puede devolver data.cleanupPending. El servidor reserva lsg-managed/. El explorador opera por producto. La búsqueda local no añade parámetros al contrato.

GET C/images/orphans requiere lectura y eliminación, acepta cursor y devuelve objectId y next. DELETE C/images/orphans/:objectId exige eliminación y verifica referencias. Estas operaciones de mantenimiento quedan fuera del flujo de borrado normal. No se ejecutaron.

## Control Center

Dashboard con dashboard.read y permisos de lectura por recurso. GET P, P/listings, P/categories y P/brands con limit=1 usan pagination.total. Separar status=PUBLISHED, status=DRAFT y availability=OUT_OF_STOCK. No inferir cifras globales de filas parciales. /admin/disponibilidad usa P/listings y PATCH de la ficha. Vista comercial bajo demanda muestra hasta cinco registros por relación con acceso de productos y listings. La navegación de vuelta recupera filtros mediante estado de historial. Sin API de usuarios, inventario o resumen de taller.
