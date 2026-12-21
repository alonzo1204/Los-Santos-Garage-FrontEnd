# Seguridad de Public y Admin

Basar F05 en la [evidencia local](../api-contracts/BACKEND_DEPENDENCIES.md). Verificar en staging antes de elegir persistencia o habilitar credenciales.

## Sesión y permisos

1. Preferir mismo origen mediante proxy HTTPS. Validar origen permitido, rutas de cookie, Secure, HttpOnly, SameSite, caducidad, rotación, revocación y cierre en múltiples pestañas. El middleware observado rechaza cross-site. Probar preflight si cambia el origen.
2. Evaluar access token solo en memoria y renovación por cookie del servidor. Sin tokens en localStorage, sessionStorage, URL o HTML. Limitar interceptor por origen exacto y ruta privada autorizada. Enviar X-LSG-Client con valor admin en las mutaciones de auth observadas. No reenviar credenciales a medios externos.
3. Resolver identidad y permisos antes de activar rutas mediante canMatch y canActivateChild. Denegar por defecto, validar retornos internos y ocultar acciones sin permiso. Exigir autorización de operación y recurso en backend incluso con URL directa.
4. Ante 401 privado coordinar una renovación concurrente única, excluir operaciones de auth y repetir solo lecturas seguras una vez. Si falla, limpiar estado y solicitar acceso. No repetir escrituras automáticamente. Ante 403 distinguir CSRF_REJECTED de permisos, informar sin renovar. Al salir solicitar revocación, limpiar datos locales y avisar si no se confirma el cierre remoto.

## Controles y verificación

- [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) exige validar en servidor orígenes, cabeceras y política de cookies. Probar origen ajeno y cabecera ausente. Acordar token adicional si el contrato lo requiere.
- [XSS en Angular](https://angular.dev/best-practices/security) exige conservar escape y sanitización. Evitar DOM directo, HTML arbitrario y bypassSecurityTrust. Validar esquemas y destinos, sanitizar contenido editorial en servidor y probar CSP y Trusted Types antes de exigirlos.
- Validadores tipados para longitud, formatos y rangos. Mapear errores del servidor a campos sin mostrar trazas. En medios limitar tamaño, tipo, dimensiones y cantidad según contrato. Exigir comprobación real de contenido, permisos y procesamiento seguro en servidor. Rechazar contenido activo no aprobado.
- Excluir Admin de SSR, indexación, caché compartida y transferencia de estado. No reenviar cookies del visitante en SSR público. Verificar con dos usuarios que ninguna respuesta, metadato o log filtra información. Mantener secretos exclusivamente en infraestructura protegida. Auditar cambios de permisos y destino de WhatsApp en servidor.

## Aplicación en F05–F07

Session y HttpClient se proveen en Admin. La URL base admite solo prefijos locales. El interceptor limita Bearer a rutas privadas y rechaza redirecciones de transporte. La renovación usa una petición compartida, comprueba identidad, reemplaza los permisos y cancela solicitudes al cerrar sesión. El vencimiento se evalúa al navegar o solicitar datos. Un 403 no renueva y una escritura con 401 requiere intervención tras renovar. El retorno solo admite segmentos administrativos internos. Los errores se interpolan como texto. No se guardan tokens en almacenamiento persistente.

Login, refresh y logout usan withCredentials y X-LSG-Client admin. Verificar en un entorno autorizado cookies HttpOnly, alcance /api/v1/auth, SameSite según entorno, Secure en producción, rotación y revocación. El servidor rechaza cross-site y orígenes no autorizados. Mantener CORS limitado. Sin confirmación de logout remoto la cookie podría sobrevivir. Comprobar concurrencia entre pestañas aparte del refresh compartido por instancia.

Imágenes solo por HTTPS público sin credenciales ni fragmentos y con query limitada a alt=media. El navegador puede contactar al host de la imagen sin referrer. Acordar orígenes permitidos y CSP antes de producción. No hay integración de transporte Firebase. Revisar permisos nuevamente en servidor para cada operación.

## Taller y Dyno

No enviar datos de consulta a servicios de analítica ni persistir datos del cliente. No usar información privada en previews. URLs de media sujetas a validación, sin acceso a mapas ECU. SVG generado con elementos de plantilla y coordenadas numéricas, sin HTML importado. Mantener la sesión privada en memoria, CSRF y reintento limitado a lecturas. Revisar [cabeceras y despliegue](../DEPLOYMENT_READINESS.md) antes de habilitar dominios públicos.
