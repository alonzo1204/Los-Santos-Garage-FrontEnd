# Decisión aprobada · Una aplicación standalone

Un workspace y una aplicación reducen duplicación de tokens, contratos, herramientas y CI para un equipo con entregas coordinadas. El Router resuelve primero /admin y luego la raíz pública. F02.1 carga cada página con loadComponent. Al crecer, cada área cargará su propio árbol con loadChildren y sus páginas con loadComponent. Mantener acceso fuera del grupo privado, fallback por área y 404 público con estado HTTP correcto. Evitar precargar Admin e importar sus módulos desde el arranque.

El coste es compartir origen, dependencias, ciclo de despliegue y posible impacto de una vulnerabilidad. Lazy loading limita descarga, no otorga aislamiento de seguridad. Dos aplicaciones permitirían CSP, dominios, escalado y despliegues separados con más coordinación de librerías y pipelines. Revisar si se exige aislamiento del panel, equipos autónomos o releases independientes.

## Flujo de datos

La página interpreta URL y eventos, el estado de la funcionalidad expone signals y computed, y el adaptador HTTP transforma DTO en modelos consumibles. Ejemplo conceptual de catálogo: cambiar moto reinicia la página, actualiza filtros de URL y sustituye la consulta anterior. No recalcular compatibilidad en el cliente. Crear modelos de presentación separados cuando haya formato o composición real.

Estado efímero en componente, filtros compartibles en URL, lista de cotización en ámbito Public y sesión en Admin. Servicios por ruta para recursos con ciclo de vida propio. Liberar suscripciones con async pipe o takeUntilDestroyed. Extraer una fachada solo cuando coordine varias operaciones.

## Renderizado y publicación

- SSR para fichas, listados indexables y contenido editable. Resolver por solicitud, hidratar con datos públicos equivalentes y marcar filtros no canónicos con política de indexación acordada. Incluir título, descripción, canonical y sitemap solo de publicaciones.
- Prerender para páginas estables independientes del CMS. No congelar horarios, precios ni contacto al compilar. Partir sin caché compartida de datos mutables hasta acordar invalidación por publicación y plazo de actualización.
- CSR para Admin. La cotización genera un estado vacío SSR y recupera la lista en el navegador. No leer almacenamiento web en servidor. Sin runtime SSR, evaluar alojamiento alternativo antes de reducir cobertura SEO.
- Medir chunks por ruta y cargas de imágenes según [pruebas](TESTING_STRATEGY.md). Dimensionar medios, diferir los secundarios y priorizar la imagen principal.

## Ejecución local y hosting pendiente

Angular SSR y Express escuchan en loopback para pruebas. Solo se admiten localhost y 127.0.0.1. La raíz usa SSR con hidratación y repetición de eventos. Admin usa CSR sin información privada. El comodín público devuelve 404. Reservar RenderMode.Prerender para rutas estables explícitas antes del comodín. Hoy no existen candidatas.

Evaluar un proceso Node persistente tras proxy TLS (control de caché y operación propia), contenedor administrado con Node (escalado y arranques en frío) o funciones con adaptador compatible con Angular SSR (verificar límites de tiempo y tamaño). Un alojamiento solo estático requiere separar el runtime SSR o revisar la estrategia. Antes de publicar definir interfaz de escucha, hosts exactos, proxy, secretos, invalidación y observabilidad. No hay proveedor elegido.

## Configuración F02.2

En el servidor compilado HOST admite 127.0.0.1 por defecto o su alias localhost. Ambos se enlazan a loopback IPv4. PORT decimal de 1 a 65535, por defecto 4000. Valores inválidos terminan con código 1. Express valida Host antes de servir estáticos y Angular conserva security.allowedHosts en angular.json. Mantener ambas listas sincronizadas. Para otro entorno definir hosts exactos por configuración de build y replicar la validación del proxy y Express después de elegir infraestructura. No confiar en cabeceras reenviadas sin validar el proxy.

El Router separa las rutas comerciales y el panel privado con carga diferida. El servidor reserva /admin y su subárbol a CSR, con no-store y noindex. Hoy una subruta administrativa desconocida recibe la shell CSR y el fallback del cliente. Las rutas públicas desconocidas reciben 404 SSR. Revisar correspondencia al añadir rutas.

## Tienda pública

StoreApi y Quote se proveen en el árbol público, sin interceptor privado. Las rutas /, /catalogo y /catalogo/:slug usan SSR. La página /cotizacion se marca noindex. El servidor usa un origen de API controlado por configuración y entrega por TransferState lecturas públicas o códigos de error para evitar diferencias al hidratar. No se reenvían cabeceras de sesión. La navegación posterior consulta el prefijo de mismo origen.

Seo gestiona título, descripción, Open Graph y canonical condicional, limpia las etiquetas al salir y emite Product y Offer solo con datos suficientes. Los enlaces filtrados llevan noindex. Se difieren LocalBusiness y Organization hasta confirmar información comercial. Hay migas visibles y se difiere BreadcrumbList hasta disponer de origen definitivo. Los detalles ausentes usan 404, los fallos de servicio devuelven 503 en ficha. El estado de filtros vive en la URL. Ver [cotización](QUOTATION_ARCHITECTURE.md).

## Renderizado comercial

Servicios, proyectos, blog, contacto y nosotros usan SSR diferido por ruta con hidratación. Las tres familias editoriales resuelven únicamente slugs publicados y devuelven 404 para ausencias. Admin y el laboratorio de desarrollo permanecen en CSR. Ver [CMS](CMS_ARCHITECTURE.md) y [media](MEDIA_ARCHITECTURE.md).

Seo reemplaza metadatos al navegar, escapa JSON-LD e incluye Organization, Product y Offer según los datos. Los esquemas de artículo, servicio y proyecto requieren publicación. BreadcrumbList y canonical necesitan origen confirmado. Posponer LocalBusiness hasta verificar ubicación. El servidor compilado bloquea rastreo e indexación locales por robots.txt y X-Robots-Tag. Revisar ambos al definir entorno público. No hay sitemap sin dominio y fuente de publicaciones.

## Taller integral

Rutas de especialidad en public/performance con SSR e hidratación. La gráfica SVG se difiere hasta entrar en pantalla. El selector de moto gestiona una página por nivel y cancela lecturas obsoletas. Los formularios de taller mantienen datos efímeros. Ver [taller](WORKSHOP_ARCHITECTURE.md), [Dyno](PERFORMANCE_ARCHITECTURE.md), [existencias](INVENTORY_ARCHITECTURE.md) y [analítica](ANALYTICS_ARCHITECTURE.md).

La portada usa [MotorcycleRepair](https://schema.org/MotorcycleRepair), tipo específico del taller, y las especialidades [Service](https://schema.org/Service). Omitir dirección y coordenadas sin confirmar. No emitir reseñas ni promesas de rendimiento.
