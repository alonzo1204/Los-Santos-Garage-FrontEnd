# Preparación SSR · Sin despliegue

El artefacto actual sirve en loopback con HOST localhost o 127.0.0.1 y PORT numérico válido. El motor SSR requiere un proceso Node compatible, por ejemplo servicio Node administrado o contenedor con proxy TLS. El alojamiento estático por sí solo no ejecuta este servidor. Si se elige Firebase Hosting, se necesita además un runtime SSR conectado mediante reglas de reescritura.

- Elegir dominio, certificados y lista exacta de hosts en proxy y Angular. El servidor actual rechaza hosts externos. No confiar en cabeceras de proxy sin delimitar el intermediario.
- Definir LSG_PUBLIC_API por entorno y alinear lsg-api y el proxy de mismo origen. proxy.conf.json solo sirve en desarrollo. El puente compilado acepta lecturas públicas sin cookies ni autorización. El proxy privado debe ir al backend con HTTPS, CORS restringido, origen CSRF y cookies Secure, HttpOnly y SameSite según topología.
- Mantener Admin CSR con no-store y noindex. El servidor añade nosniff, política de referente y CSP básica que restringe base, objetos y enmarcado. Ensayar CSP con nonces, dominios de medios y estilos en staging. Validar HSTS solo con TLS definitivo.
- Excluir muestras del entorno productivo. Evitar caché compartida de datos privados y precios. Cachear estáticos con hash y política inmutable en el proxy. Verificar 404 reales, 5xx, tiempos de espera y recuperación. Excluir credenciales, consultas y datos personales de logs.
- Supervisar el proceso Node y la disponibilidad del backend con su health/ready. Acordar alertas, reversión y pruebas de arranque. Configurar origen para canonical y revisar robots.txt y X-Robots-Tag del entorno local antes de abrir la indexación. Sitemap pendiente de dominio y contratos de publicación.
