# Revisión consolidada pendiente

| Responsable propuesto | Acción | Evidencia necesaria |
|---|---|---|
| Propietario y QA | Revisar el administrador en escritorio y móvil, campos técnicos JSON y claridad de errores | Aceptación visual, lector de pantalla, zoom y navegadores adicionales |
| Backend y seguridad | Facilitar entorno de integración autorizado y cuentas aisladas con perfiles distintos | Orígenes, CSRF, SameSite, Secure, rotación, revocación, cambio de permisos y concurrencia entre pestañas |
| Backend y QA | Confirmar activación comercial y permisos de listings, productos y revisión | 403, conflictos de dependencias, precios, rangos, dictámenes opuestos, conservación y reinicio de revisión, lectura tras persistir |
| Infraestructura | Definir proxy de mismo origen, hosting SSR, política de medios y CSP | Confirmar cachés, hosts, HTTPS, cookies y dominios de imagen autorizados |
| Responsable de medios | Acordar almacenamiento Firebase, transporte y reglas | No hay bucket, claves ni carga binaria en esta entrega |
| Frontend | Revisar incremento del paquete inicial y comportamiento en red lenta | Perfilado antes de publicación. Confirmar estado remoto antes de repetir escrituras inciertas |

No se autorizó integración real, ni siquiera por la presencia de instrucciones de instalación del backend. Mantener separada la verificación de contratos de la validación persistente. Si se aprueba un siguiente macroprompt, contrastar nuevamente los SHA y revisar primero la nueva API pública de productos y el adaptador público del selector. Sin avances automáticos.
