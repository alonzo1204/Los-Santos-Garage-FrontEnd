# Dependencias del backend

La [matriz administrativa](ADMIN_MATRIX.md) sustituye la inspección preliminar de F01 para F05–F07. Se verificó el código de main en 17be3e53e781daeb8871fb4e6b21e5812a58c07f. Se hicieron lecturas públicas en desarrollo sin escrituras. No se verificó un despliegue.

| Área | Dependencia pendiente |
|---|---|
| F05 | Entorno autorizado, roles de prueba, CORS, atributos reales de cookies, renovación, revocación y límites |
| F06 | Datos desechables, restricciones de jerarquía, duplicados y desactivación |
| F07 | Permisos de listings y verificación, conflictos, historial y comprobación persistente. Storage se integra aparte |
| F08–F10 | Reemplazar la muestra de desarrollo por publicaciones comerciales aprobadas. Nunca usar endpoints privados para visitantes |
| F10–F14 | Contacto validado por el taller, publicación, medios, caché, precios y disponibilidad |
| F15 | Operaciones, seguridad, auditoría consultable y métricas autorizadas |

Antes de probar escrituras, acordar responsable, entorno aislado y limpieza. No cambiar permisos o ejecutar seeders desde el frontend.

La inspección comenzó en 324526f834b62398210e1572288597a589f5a994. La [comparación de revisiones](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd/compare/324526f834b62398210e1572288597a589f5a994...f3592c2e834fdfc755619a52752d4c20a9a7bc35) mostró un commit adicional con /public/products y sus contratos de lectura. No cambió ninguna operación administrativa. Verificar permisos comerciales de listings por separado.

## Macroprompt 02

Nueva referencia de backend 3e07753dc3cdd37766cb0d35cb3c31df96db5a1a. La [matriz pública](PUBLIC_MATRIX.md) documenta lectura de productos publicados, taxonomías, compatibilidad, relacionados y motos activas. Verificar imágenes WebP y registros reales cuando el entorno esté disponible. El propietario confirmó conexión administrativa. La evidencia de cada operación privada sigue separada.

## F11–F13

Faltan configuración editable, publicación editorial y medios generales. Revisar [requisitos por entidad](CMS_BACKEND_REQUIREMENTS.md). La integración de imágenes de producto requiere Storage activado y prueba de escritura autorizada.

## Priorización del Macroprompt 04

P0 para contenido y publicación, P1 para operación privada y P2 para ampliaciones. Ver [taller](WORKSHOP_BACKEND_REQUIREMENTS.md), [Dyno](PERFORMANCE_DYNO_REQUIREMENTS.md) y [operaciones](OPERATIONS_BACKEND_REQUIREMENTS.md). La ampliación internacional se gestiona fuera del frontend. No se importaron registros.
