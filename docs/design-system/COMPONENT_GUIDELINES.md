# Componentes standalone · F03.1

Importar directamente la clase necesaria desde [shared/ui](../../src/app/shared/ui). Todos usan inputs tipados. Mantener contenido comprensible sin depender del color.

| Selector | Contrato y uso |
|---|---|
| button[lsgButton] | Botón nativo de tipo button por defecto. variant primary, secondary, outline, ghost o danger. size sm, md o lg. Usar disabled nativo y evento click. Explicitar type para enviar formularios |
| lsg-input | fieldId único y label obligatorios. help, placeholder, error, required y disabled. Vincular [(value)] a texto. El error sustituye la ayuda y usa aria-invalid y aria-describedby. No incorpora todavía ControlValueAccessor |
| lsg-badge | tone y texto proyectado. Señala estado sin interacción |
| lsg-card | Proyecta contenido, elevated opcional. El consumidor establece jerarquía de encabezados |
| lsg-spinner | size sm, md o lg y label accesible. role status. Evitar múltiples anuncios de la misma operación |
| lsg-skeleton | shape line o circle. Decorativo y oculto a tecnologías asistivas. Acompañar con información de carga |
| lsg-alert | title obligatorio y detalle proyectado. tone success, info, warning o error. announce nulo para texto estático, status para novedades y alert únicamente para urgencias |

## Revisión

Con npm start abrir [Sistema visual](http://localhost:4200/design-system). Cambiar entre Público y Admin, recorrer con Tab y Enter, escribir uno y después tres caracteres, comprobar contraste, zoom y movimiento reducido. El reemplazo de rutas solo se activa en desarrollo. Producción no registra esta página.

Ejecutar npm test -- --watch=false y npm run build antes de npm run test:e2e. Playwright inicia un servidor de desarrollo dedicado en 127.0.0.1:4281 y usa el handler SSR compilado por separado. Mantener libres esos recursos. Revisar con lector de pantalla y zoom real antes de aceptar accesibilidad integral.
