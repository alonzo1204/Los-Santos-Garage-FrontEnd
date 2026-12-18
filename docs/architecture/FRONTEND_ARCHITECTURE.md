# Decisión propuesta · Una aplicación standalone

Un workspace y una aplicación reducen duplicación de tokens, contratos, herramientas y CI para un equipo con entregas coordinadas. El Router resuelve primero /admin y luego la raíz pública. Cada área carga su propio árbol con loadChildren y sus páginas con loadComponent. Mantener acceso fuera del grupo privado, fallback por área y 404 público con estado HTTP correcto. Evitar precargar Admin e importar sus módulos desde el arranque.

El coste es compartir origen, dependencias, ciclo de despliegue y posible impacto de una vulnerabilidad. Lazy loading limita descarga, no otorga aislamiento de seguridad. Dos aplicaciones permitirían CSP, dominios, escalado y despliegues separados con más coordinación de librerías y pipelines. Revisar si se exige aislamiento del panel, equipos autónomos o releases independientes.

## Flujo de datos

La página interpreta URL y eventos, el estado de la funcionalidad expone signals y computed, y el adaptador HTTP transforma DTO en modelos consumibles. Ejemplo conceptual de catálogo: cambiar moto reinicia la página, actualiza filtros de URL y sustituye la consulta anterior. No recalcular compatibilidad en el cliente. Crear modelos de presentación separados cuando haya formato o composición real.

Estado efímero en componente, filtros compartibles en URL, lista de cotización en ámbito Public y sesión en Admin. Servicios por ruta para recursos con ciclo de vida propio. Liberar suscripciones con async pipe o takeUntilDestroyed. Extraer una fachada solo cuando coordine varias operaciones.

## Renderizado y publicación

- SSR para fichas, listados indexables y contenido editable. Resolver por solicitud, hidratar con datos públicos equivalentes y marcar filtros no canónicos con política de indexación acordada. Incluir título, descripción, canonical y sitemap solo de publicaciones.
- Prerender para páginas estables independientes del CMS. No congelar horarios, precios ni contacto al compilar. Partir sin caché compartida de datos mutables hasta acordar invalidación por publicación y plazo de actualización.
- CSR para Admin y cotización. No leer almacenamiento web en servidor. Sin runtime SSR, evaluar alojamiento alternativo antes de reducir cobertura SEO.
- Medir chunks por ruta y cargas de imágenes según [pruebas](TESTING_STRATEGY.md). Dimensionar medios, diferir los secundarios y priorizar la imagen principal.
