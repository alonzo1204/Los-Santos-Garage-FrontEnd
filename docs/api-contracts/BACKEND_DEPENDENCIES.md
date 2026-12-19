# Dependencias del backend

La [matriz administrativa](ADMIN_MATRIX.md) sustituye la inspección preliminar de F01 para F05–F07. Se verificó el código de main en f3592c2e834fdfc755619a52752d4c20a9a7bc35. No se verificó un despliegue ni se tocó ninguna base de datos.

| Área | Dependencia pendiente |
|---|---|
| F05 | Entorno autorizado, roles de prueba, CORS, atributos reales de cookies, renovación, revocación y límites |
| F06 | Datos desechables, restricciones de jerarquía, duplicados y desactivación |
| F07 | Permisos de listings y verificación, conflictos, historial y comprobación persistente. Storage se integra aparte |
| F08–F10 | Revisar de nuevo los routers públicos y datos vendibles. Nunca usar endpoints privados para visitantes |
| F10–F14 | Contacto validado por el taller, publicación, medios, caché, precios y disponibilidad |
| F15 | Operaciones, seguridad, auditoría consultable y métricas autorizadas |

Antes de probar escrituras, acordar responsable, entorno aislado y limpieza. No cambiar permisos o ejecutar seeders desde el frontend.

La inspección comenzó en 324526f834b62398210e1572288597a589f5a994. La [comparación de revisiones](https://github.com/alonzo1204/Los-Santos-Garage-BackEnd/compare/324526f834b62398210e1572288597a589f5a994...f3592c2e834fdfc755619a52752d4c20a9a7bc35) mostró un commit adicional con /public/products y sus contratos de lectura. No cambió ninguna operación administrativa. Verificar permisos comerciales de listings por separado.
