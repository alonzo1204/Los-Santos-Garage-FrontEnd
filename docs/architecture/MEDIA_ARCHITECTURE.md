# Medios de producto

Angular usa el proxy de mismo origen. core/media.ts permite HTTPS sin credenciales ni tokens, rechaza hosts locales habituales, IP literales y esquemas inseguros. Acepta la ruta pública de UUID WebP y, solo en desarrollo, el patrón de ilustraciones demo. Reescribe el prefijo según API_BASE. No resuelve DNS ni acredita derechos de uso. Validar dominios de publicación y política CSP antes del lanzamiento. No descargar archivos externos desde SSR.

StoreApi reduce cada foto a url y altText antes de TransferState. El navegador usa no-referrer. Una imagen inválida pierde la miniatura, sin perder la ficha. La API pública puede denegar media de productos invisibles. El administrador no debe intentar acceder directamente al bucket.

La ficha de producto permite búsqueda por alt en la página actual, ampliación y selección para editar, cambio de orden, estado y principal. Se conserva el alta manual por URL. Los objetos administrados solo permiten metadatos editables. No existe catálogo global de activos ni relación de usos generales.

Upload valida extensión, MIME, peso y dimensiones decodificadas. Descarta la selección y libera la URL temporal. Envía el File sin multipart mediante el cliente autenticado. El servidor verifica firma, animación, dimensiones y recodifica a WebP. Se indica actividad sin porcentaje. Descartar antes del envío es seguro. Interrumpir un POST en curso no garantiza reversión. Ante fallo ambiguo consultar la lista antes de repetir. Tras 201 se relee la ficha. Un 503 requiere revisar Storage. cleanupPending indica que el registro se eliminó y el archivo necesita revisión. No hay limpieza automática desde el navegador.

Ver [matriz administrativa](../api-contracts/ADMIN_MATRIX.md). No hay SDK de Firebase ni claves en el frontend. Falta prueba persistente con Storage activo, permisos de prueba y autorización expresa.
