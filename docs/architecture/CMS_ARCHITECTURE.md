# Arquitectura editorial

La configuración pública temporal está en src/app/public/commerce.ts. BUSINESS lee las opciones de HTML una vez por contexto de inyección. No guardar secretos ni borradores en el bundle. Las listas parten vacías y published filtra por estado y orden. Solo incorporar contenido revisado. La fuente futura debe entregar exclusivamente publicaciones vigentes.

CommercialPage comparte ruta diferida y estado de búsqueda local. La colección determina si existe el slug. En SSR se usa RESPONSE_INIT para 404. Ante una futura caída de API se debe entregar 503 y ofrecer reintento. Story consume bloques de texto interpolado, galería y comparación opcionales. No usa HTML arbitrario. Los relacionados editoriales se cruzan con entradas visibles. Las relaciones de producto deben llegar verificadas por el backend.

El reemplazo de archivos de desarrollo incluye /cms-preview en CSR, con configuración, banner, contacto, SEO y edición de prueba de las tres familias. Los campos viven en memoria y se pierden al recargar. No hay sincronización, acceso admin, permiso ficticio ni botón de publicación. No introducir material privado en este laboratorio accesible localmente.

Para producción implementar un adaptador público SSR con TransferState por ruta y revisión y otro administrativo CSR con sesión, autorización efectiva y control de versiones. Habilitar la navegación privada solo después de acordar [los contratos](../api-contracts/CMS_BACKEND_REQUIREMENTS.md).
