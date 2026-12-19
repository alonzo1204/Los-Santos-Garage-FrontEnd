# Componentes standalone · F03.2

Importar directamente la clase necesaria desde [shared/ui](../../src/app/shared/ui). Todos usan inputs tipados. Mantener contenido comprensible sin depender del color.

| Selector | Contrato y uso |
|---|---|
| button[lsgButton] | Botón nativo de tipo button por defecto. variant primary, secondary, outline, ghost o danger. size sm, md o lg. Usar disabled nativo y evento click. type submit o reset explícito dentro de formularios. loading muestra indicador, activa disabled nativo y aria-busy. Mantener un estado textual anunciado y bloquear reentradas en el manejador |
| lsg-input | fieldId único y label obligatorios. help, placeholder, error, required y disabled. Vincular [(value)] a texto. El error sustituye la ayuda y usa aria-invalid y aria-describedby. ControlValueAccessor para Reactive Forms tipados |
| lsg-badge | tone y texto proyectado. Señala estado sin interacción |
| lsg-card | Proyecta contenido, elevated opcional. El consumidor establece jerarquía de encabezados |
| lsg-spinner | size sm, md o lg y label accesible. role status. Evitar múltiples anuncios de la misma operación |
| lsg-skeleton | shape line o circle. Decorativo y oculto a tecnologías asistivas. Acompañar con información de carga |
| lsg-alert | title obligatorio y detalle proyectado. tone success, info, warning o error. announce nulo para texto estático, status para novedades y alert únicamente para urgencias |

## Revisión

Con npm start abrir [Sistema visual](http://localhost:4200/design-system). Cambiar entre Público y Admin, recorrer con Tab y Enter, escribir uno y después tres caracteres, comprobar contraste, zoom y movimiento reducido. El reemplazo de rutas solo se activa en desarrollo. Producción no registra esta página.

Ejecutar npm test -- --watch=false y npm run build antes de npm run test:e2e. Playwright inicia un servidor de desarrollo dedicado en 127.0.0.1:4281 y usa el handler SSR compilado por separado. Mantener libres esos recursos. Revisar con lector de pantalla y zoom real antes de aceptar accesibilidad integral.

## Formularios

Elegir un solo propietario del valor. Usar [(value)] para texto independiente o [formControl] o formControlName para Forms. En modo reactivo usar control.disable() y enable(). writeValue sincroniza sin emitir cambios de usuario. El evento input actualiza el modelo y blur marca touched. Un efecto posterior al render reconcilia el reset HTML con el valor restaurado por Angular, aunque no cambie la señal visible.

Usar FormControl<string> no anulable para restaurar el valor inicial o FormControl<string | null> para permitir null, presentado como vacío. Conservar Validators.required y el indicador required, asociar mensajes mediante error y help. Tipos admitidos text, email, password, search y tel. Reservar number para un contrato numérico separado con política de null, decimales y formato local.

En la demo probar nombre de tres caracteres y referencia en mayúsculas y números, por ejemplo ABC. Validar simula una espera local de 1,2 segundos sin peticiones. Restablecer devuelve el ejemplo inicial con referencia intencionalmente inválida.

## Macroprompt 02

ProductCard conserva proporción de imagen, texto alternativo, precio publicado, ajuste y acción de cotizar. BikePicker reinicia los niveles dependientes. El buscador mantiene foco en el cuadro combinado y permite flechas, Enter y Escape. Galería, filtros y resumen usan dialog nativo. Se mantiene la UI administrativa con cambios acotados de espaciado, lectura de filas y estados. Ver [guía comercial](COMMERCIAL_UX_GUIDELINES.md).
