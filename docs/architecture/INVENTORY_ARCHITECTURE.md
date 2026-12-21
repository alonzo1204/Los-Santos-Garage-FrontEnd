# Existencias y disponibilidad

La ruta privada /admin/disponibilidad consume exclusivamente listings con filtros remotos. Los estados IN_STOCK, LOW_STOCK, OUT_OF_STOCK, ON_REQUEST y PREORDER describen la publicación. Los operadores con permiso de actualización editan una ficha individual. La consulta del cliente no inmoviliza piezas.

La fuente futura de existencias deberá mantener un libro de movimientos por producto, unidad y ubicación. Registrar entradas, consumo de taller y entregas comerciales de forma transaccional e idempotente, con referencias a órdenes y reversos auditados. No sumar páginas, inferir cantidades ni ajustar existencias desde el navegador. [Contratos](../api-contracts/OPERATIONS_BACKEND_REQUIREMENTS.md).
