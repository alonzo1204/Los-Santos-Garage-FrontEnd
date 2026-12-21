# Contratos editoriales requeridos · Macroprompt 03

Revisión backend c3ac0c132f24037b191e372c2e032fe27e4fadf6. Existen productos, publicaciones, media por producto, motocicletas, autenticación y salud. No hay CMS ni biblioteca general en el router inspeccionado. Lo siguiente es una **propuesta para backend**. Los nombres son conceptuales, sin rutas HTTP asignadas ni códigos nuevos de permisos. Ningún cliente debe enviar estas operaciones hasta que el servidor las defina.

## Operaciones y reglas compartidas propuestas

Para cada colección se requieren GET de lista y detalle, POST de creación, PATCH de edición y orden, consulta privada de vista previa y transiciones explícitas de publicación, retirada y archivo. Para un singleton se requieren GET vigente, edición de revisión, vista previa y las mismas transiciones, sin paginación. Separar lectura pública GET por slug de lectura privada por ID. No usar flags enviados por el navegador para conceder visibilidad.

- DTO privado común con id, versión, idioma, estado, posición, fechas y responsable de modificación. DTO público limitado a campos publicados y medios autorizados. Revisión optimista por versión con 409 si hay conflicto. Normalizar slug minúsculo único por sección y reservar rutas del sistema.
- Colecciones paginadas con page, limit (propuesta 1–50), total y totalPages. Orden estable por posición e ID. Búsqueda textual y filtros por categoría, estado y fecha. Estado privado únicamente en administración. Limitar también relaciones, miniaturas y tamaño de bloques.
- Separar permisos de lectura interna, edición, publicación y eliminación en cada módulo. Autorizar por operación y entidad. Conservar auditoría, validación de sesión y CSRF. Revisar permisos efectivos con el propietario. Borrador → publicado → retirado → archivado. Editar un publicado crea revisión privada. Al retirar invalidar caché, relaciones y sitemap de forma coherente.
- Aceptación transversal con pruebas de acceso denegado, 404 público para borradores y retirados, previsualización privada sin caché ni indexación, orden y paginación estables, publicación atómica, validaciones 400/422 y conflictos 409. Distinguir interrupción 5xx de inexistencia.

## Especificación por recurso

Cada fila hereda las operaciones, estados, paginación, permisos y aceptación anteriores salvo las diferencias indicadas.

| Entidad y endpoints funcionales | DTO y relaciones | Controles, dependencias y aceptación |
|---|---|---|
| Configuración, singleton vigente e historial privado | nombre, eslogan, descripción, logo, dominio, teléfono, WhatsApp, correo, dirección, coordenadas, entrega, instalación y condiciones | Edición de configuración restringida. Validar E.164, correo, HTTPS y rangos geográficos. Requiere medios y aprobación del destino. Actualizar el destino en todas las consultas |
| Home, singleton y composición ordenada | encabezado, CTA interno, referencias a banners, categorías, servicios, proyectos y artículos | Autorizar composición. Validar rutas y resolver solo relaciones visibles. Al retirar un destacado desaparece del inicio |
| Banners, colección y filtro de vigencia | título, medio, texto alternativo, sección, fechas y orden | Validar derechos, intervalo y destino interno. Solo devolver campañas vigentes según hora de servidor |
| Servicios y categorías, colecciones y detalle por slug | título, resumen, alcance, proceso, beneficios, requisitos, FAQ, galería y relacionados | Requiere aprobación del taller. Validar categoría activa y textos obligatorios. Detalle consultable sin inventar tarifas |
| Proyectos, colección y detalle por slug | modelo, año, variante, objetivo, proceso, componentes, servicios, productos, fecha, resultados y par comparativo | Requiere autorización de fotos y evidencia de resultados. Validar referencias y par completo. Sin evidencia omitir métricas |
| Artículos y categorías, búsqueda y detalle por slug | portada, extracto, bloques tipados, autor confirmado, fecha, lecturas, productos y servicios vinculados | Rechazar HTML ejecutable y tipos desconocidos. No exponer cuentas privadas. Comprobar búsqueda y relaciones publicadas |
| Nosotros, singleton | bloques de identidad, equipo, instalaciones y galería | Validar consentimiento, evitar datos privados. Secciones opcionales ausentes desaparecen |
| Redes, colección por canal | etiqueta, URL, orden y configuración asociada | Validar dominio, HTTPS y ausencia de credenciales. Retirada sincronizada en contacto y pie |
| Horarios, colección por sede | zona horaria, día, intervalos y excepciones | Impedir solapes y validar zona. Una excepción reemplaza el horario regular |
| Contacto, singleton | canales habilitados, sede, indicaciones y FAQ | Referenciar configuración y horarios. Comprobar caída segura sin WhatsApp y ausencia de envío automático |
| FAQ, colección por entidad | pregunta, respuesta de texto, propietario y posición | Evitar asociaciones huérfanas. Al retirar una respuesta desaparece del conjunto público |
| Galerías, colección por entidad y reordenación | medio, alt contextual, crédito, posición y papel antes/después | Verificar derechos, duplicados y referencias. No mostrar un comparador incompleto |
| Biblioteca, colección, carga, usos y eliminación condicionada | ID, tipo, dimensiones, variantes, URL pública, alt, derechos, usos y estado de procesamiento | Diferenciar subida y eliminación. Servidor valida bytes y recodifica. Privado hasta aprobación. Bloquear borrado con usos y auditar limpieza. Requiere Storage operativo |
| SEO, singleton de valores por defecto y detalle por entidad | título, descripción, imagen, slug, indexación y canonical calculado | Validar origen único y texto plano. Requiere dominio y publicaciones. Generar listado paginado de URLs visibles para sitemap |
| Publicación y permisos, transiciones por recurso y consulta de capacidades | versión, acción, motivo, visibilidad y auditoría privada paginada | Backend decide capacidades. Probar que un editor sin autorización no publica ni altera roles, y que una revisión privada no reemplaza al publicado |

Antes de conectar, backend debe entregar esquemas, límites, errores, ejemplos de DTO público y privado, matriz de permisos, pruebas de transición y política de invalidación. El alta de imágenes de producto no concede derechos sobre esta biblioteca.

## Ampliación 04 · Contratos propuestos

En 17be3e53e781daeb8871fb4e6b21e5812a58c07f sigue sin existir router CMS. P0 incluye nombre, mensaje, logo, pilares, especialidades, marcas atendidas, contacto, atención, datos opcionales del dinamómetro, SEO, Home, servicios, proyectos, blog, galerías y FAQ. Extender el DTO de servicio con compatibilidad por marca, modelo, variante y años, precio por consulta, fijo o desde en PEN o USD y duración opcional. Validar importe positivo si corresponde y coherencia de referencias. Excluir tarifas privadas. Mantener publicación diferenciada y entrega SSR por slug.

P1 incluye asociación de resultados y gestión de medios especializados. P2 incorpora importación validada. Aplicar operaciones y políticas comunes de este documento. Consultar [requisitos de taller](WORKSHOP_BACKEND_REQUIREMENTS.md) y [resultados](PERFORMANCE_DYNO_REQUIREMENTS.md).
