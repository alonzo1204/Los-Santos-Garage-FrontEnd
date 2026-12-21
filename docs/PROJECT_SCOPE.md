# Alcance comercial

## Lanzamiento inicial por etapas

El MVP operativo se completa con proyectos realizados, galería básica y blog técnico con edición y publicación en F12 antes del lanzamiento comercial. Las ampliaciones multimedia pueden llegar después.

**Public** permite descubrir servicios técnicos, reprogramaciones ECU y personalizaciones, consultar ubicación, horarios, redes y contacto, buscar y filtrar repuestos y accesorios, seleccionar moto y revisar detalle, imágenes y compatibilidad. Distinguir coincidencia confirmada, incompatibilidad y falta de información según la API. Una ausencia de datos jamás confirma un ajuste.

**Admin** requiere sesión y permisos. El operador mantiene marcas de motos, modelos, generaciones y variantes, marcas comerciales, categorías y subcategorías, productos, SKU/OEM/MPN, atributos, compatibilidades, imágenes, precio y disponibilidad informativa. Edita inicio, servicios, contacto y destino comercial. La publicación debe reflejarse sin modificar código ni desplegar. Comprobar con dos sesiones independientes que un borrador queda privado y que el cambio publicado aparece dentro del plazo acordado.

## Cotización anónima

1. Consultar directamente desde el detalle o añadir a una lista. Agrupar por referencia vendible y variante confirmadas. Editar cantidades enteras positivas y eliminar líneas. Bloquear el envío vacío.
2. Decidir en F10 entre sessionStorage, aislado por pestaña y limitado a su sesión, y localStorage, que permite recuperar la lista tras cerrar el navegador y compartirla entre pestañas pero requiere resolver conflictos y exposición en equipos compartidos. Ambos son legibles por JavaScript. Proponer caducidad explícita de 24 horas, limpieza manual y acceso solo tras hidratación. Sin persistencia implementada. Guardar solo referencias, cantidades, moto opcional y fecha. Validar al recuperar, tolerar almacenamiento deshabilitado usando memoria y volver a consultar productos antes del envío. Avisar si cambió el precio o desapareció una referencia.
3. Mostrar una vista previa con intención de consulta, moto seleccionada, líneas de cantidad, nombre, identificador público y enlace, y solicitud de confirmación de precio, disponibilidad y ajuste. No incluir identificadores internos. Permitir copiar si el mensaje excede el límite probado del canal.
4. Usar únicamente el número oficial validado desde configuración publicada. Construir enlace HTTPS a wa.me con dígitos internacionales y texto codificado una vez. Abrir por acción explícita. Sin destino válido, desactivar el enlace y ofrecer contacto alternativo verificado. Conservar la lista al regresar.

La consulta no confirma venta, reserva ni envío del mensaje. Sin pagos en línea ni registro obligatorio.

## Después del MVP

Búsqueda inteligente, filtros avanzados, relacionados, nuevos ingresos, promociones y destacados. Galerías multimedia avanzadas, banners, testimonios y preguntas frecuentes con sus editores. Inventario con movimientos, gestión avanzada de precios, usuarios, roles y permisos, visor de auditoría, dashboard, estadísticas y reportes. El control de permisos y la auditoría de cambios sensibles en servidor se requieren desde el primer uso administrativo.

## Confirmación del propietario · Macroprompt 04

Taller integral multimarca con reprogramación ECU, remapeo, performance, pruebas en dinamómetro propio, servicios generales, mantenimiento, cambios de aceite, reparaciones y venta de repuestos y accesorios. Performance, Service, Engineering, Store y Builds son secciones comerciales editables. Consultas y compras por WhatsApp. Las solicitudes no son citas. Proyectos y blog siguen en el lanzamiento. No se publican resultados ni fotos sin autorización.
