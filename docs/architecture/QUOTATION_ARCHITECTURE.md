# Cotización anónima

Quote es un servicio Angular provisto en el árbol público. Signals conserva líneas, moto, cantidad total, estado de preparación, alertas y subtotales. La identidad del producto es su id. El slug permite releer la ficha. El contrato actual no expone otra variante vendible. Se consolidan duplicados, con límites locales de 1 a 999 unidades por línea y 50 productos distintos. Estos límites no indican stock.

## Persistencia y SSR

localStorage permite recuperar una lista después de cerrar el navegador. La clave lsg.quote.v1 conserva updated, id, slug y qty por línea y los cuatro identificadores públicos de moto con año opcional. Se descartan entradas inválidas y caducadas. El TTL predeterminado de 24 horas desde la última modificación se ajusta con la etiqueta meta lsg-quote-hours en horas positivas. No se persisten importes, descripciones, tokens, comentarios ni datos personales. Sin acceso al almacenamiento la selección vive en memoria.

La recuperación se ejecuta después del render en navegador. SSR no accede al almacenamiento. Se relee cada nodo de la moto y se valida su relación y rango. Se consulta cada ficha por slug y se exige el mismo id. Las consultas tienen concurrencia acotada. Los ajustes específicos se comprueban contra compatibilities. Los precios en cadenas se suman en céntimos con BigInt por moneda. Los precios ausentes se excluyen del subtotal.

## Preparación del mensaje

Actualizar y preparar vuelve a consultar el servidor. Una retirada, error o cambio de identidad bloquea la preparación. Un cambio de importe, disponibilidad o ajuste exige revisión. Se conserva la lista para corregir y reintentar. El enlace directo también requiere actualizar la ficha. La cotización no efectúa pedidos, reservas ni pagos.

Configurar en src/index.html una etiqueta meta con name igual a lsg-whatsapp y content igual al número internacional autorizado, de 8 a 15 dígitos sin signo ni espacios. Con destino vacío o inválido no se presenta un enlace wa.me. La consulta se codifica con encodeURIComponent, sin incluir información interna. Para enlaces de más de 1800 caracteres se ofrece copia desde la página de cotización. El comentario opcional solo vive en esa vista. La confirmación de envío ocurre en WhatsApp. Ninguna prueba envía mensajes.
