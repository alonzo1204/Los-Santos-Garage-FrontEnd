# Dependencias del backend

Lectura estática del directorio hermano Los-Santos-Garage-BackEnd el 18-12-2026. [Repositorio de referencia](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd). Git rechazó consultar la revisión por diferencia de propietario. No se cambió la confianza de Git. Sin comparación remota ni validación de despliegue. Las rutas son relativas a API_PREFIX según src/app.ts y src/routes/index.ts.

| Área | Evidencia local | Falta confirmar con backend |
|---|---|---|
| F05 sesión | src/modules/auth/auth.routes.ts registra POST /auth/login, /auth/refresh, /auth/logout, GET /auth/me y PATCH /auth/change-password. auth.controller.ts devuelve accessToken en login y renovación y usa cookie HttpOnly para refresh. auth.middleware.ts lee Bearer | DTO, permisos efectivos, revocación, expiración, errores, política de cookies por entorno y recuperación tras recarga |
| F05 protección | src/middlewares/csrf.middleware.ts comprueba X-LSG-Client igual a admin, rechaza Sec-Fetch-Site cross-site y Origin presente no permitido. Hay límites en login y refresh | Topología, CORS, cookies, 429 y cabeceras permitidas |
| F06 y F08 motos | Montajes /public/motorcycles y /admin/motorcycles | Jerarquía, campos publicados, filtros y permisos por operación |
| F07 productos | /admin/products y composición de catálogo, marcas, categorías e identificadores en src/modules/products/product.routes.ts | Operaciones habilitadas, SKU/OEM/MPN, atributos, relaciones de ajuste, imágenes, validación y concurrencia |
| F08–F10 catálogo público | docs/handoff/CURRENT_STATUS.md indica Product Listings pendiente y validación de integración abierta | Publicación, búsqueda, paginación, detalle, identificador vendible, compatibilidad y relectura para cotizar. Nunca sustituir con API administrativa |
| F10–F14 contenido y comercio | Sin contrato verificado | Configuración pública del contacto, servicios, medios, borradores, publicación, invalidación, moneda, precios, disponibilidad y promociones |
| F15 operación | Sin contrato verificado | Usuarios, roles, auditoría consultable, periodos y métricas agregadas |

F02 puede iniciar sin API tras aprobación. Solicitar prefijo, versión, esquema OpenAPI o ejemplos saneados, matriz de permisos y entorno de pruebas antes de integrar. El taller debe validar número y contenido. La lista anónima propuesta no requiere persistencia en backend.
