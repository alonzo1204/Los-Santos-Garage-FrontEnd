# Integración REST

## Control de versiones entre repositorios

1. Backend mantiene el contrato y publica esquema OpenAPI versionado, revisión y notas de cambio. Es un proceso propuesto. Mientras falte, registrar ejemplos saneados como provisionales junto al consumidor y mantener la [matriz](BACKEND_DEPENDENCIES.md).
2. Frontend referencia una revisión inmutable y compara el esquema al actualizar. Revisar campos obligatorios, nulabilidad, enums, códigos, seguridad y semántica de filtros. Tratar cambios incompatibles con transición coordinada y soporte de la versión anterior hasta migrar consumidores.
3. Generar o adaptar DTO tipados en data-access. No editar artefactos generados a mano. Validar límites en runtime cuando el dato sea crítico. Convertir a modelos internos y exponer a UI solo lo necesario. Mantener clientes públicos y privados independientes.
4. En PR registrar revisión de origen, validar esquemas y fixtures, probar adaptadores y ejecutar smoke en entorno autorizado. Si divergen, bloquear esa integración y reportar al responsable. Mocks por proveedor explícito de desarrollo o test, nunca fallback silencioso en producción.

## Política cliente

- Inyectar URL base, prefijo y versión verificados por entorno local, staging y producción. No asumir /v1. Validar configuración pública al iniciar. Separar destino interno de SSR de la URL del navegador y permitir solo hosts conocidos. Resolver contenido comercial desde API.
- Mantener filtros, orden y navegación en URL sin información sensible. Serializar valores permitidos según contrato. Confirmar cursor o página, índice inicial, tamaño máximo, totales y criterio de desempate. Reiniciar paginación al cambiar filtros. Usar debounce para texto, distinctUntilChanged y switchMap para descartar resultados obsoletos.
- Modelar estados idle, loading, success, empty y error. Diferenciar filtro sin resultados de fallo de red. Conservar filtros al reintentar y anunciar cambios accesibles.
- Normalizar status, código, errores de campo y referencia de correlación si existen. Para 400/422 mostrar validación, 404 ausencia, 409 conflicto con relectura y 429 respetar Retry-After si está presente. Limitar reintentos de lecturas transitorias con espera incremental. No repetir mutaciones de resultado incierto. [401 y 403](../architecture/SECURITY_STRATEGY.md).
- En SSR transferir solo lecturas públicas seguras por solicitud. Verificar equivalencia de claves entre servidor y navegador, límites de espera y estado de error real si falla la fuente.

## Implementación administrativa

Ver [matriz vigente](ADMIN_MATRIX.md) y [ejecución local](../../README.md). El cliente usa el mismo origen, prefijo configurable y proxy opcional en desarrollo. La restauración de sesión comparte la renovación. CatalogApi limita las rutas a recursos conocidos y UUID. Los filtros por URL se limitan a campos admitidos, con debounce, paginación y cancelación mediante switchMap. Los montos se transmiten como cadenas. Formularios y estados se guardan por operación. Las confirmaciones se muestran separadas de un posible fallo de relectura. Tras una caída de conexión comprobar el estado persistido antes de repetir una escritura. No se cachean datos administrativos en SSR.

## Macroprompt 02

Aplicar la [matriz pública](PUBLIC_MATRIX.md). El navegador solicita el prefijo local /api/v1/public. Angular usa por defecto el proxy de desarrollo. El servidor compilado admite únicamente lecturas en las familias públicas documentadas y no reenvía credenciales. Configurar LSG_PUBLIC_API con la base completa y controlada en servidor si cambia el origen. Para otros prefijos alinear el proxy y el meta lsg-api. La configuración de WhatsApp es independiente. Los errores de API no se sustituyen por datos de demostración.
