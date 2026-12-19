# F04.1 · Revisión

Validar visualmente la portada y menú, lector de pantalla, zoom nativo y otros navegadores. Capturas locales ignoradas por Git en .angular/review con anchos 320, 375 y 1440. Confirmar cierre visual de F03 y futura CI de F04.1. No confundir la CI de base con esta entrega.

F04.2 propuesta tras aprobación: shell Admin CSR, sidebar accesible, topbar, breadcrumbs y contenido adaptable. Mantener separación de recursos y reservar identidad y permisos para el contrato de autenticación. Los destinos comerciales y grupos adicionales de pie dependen de funcionalidades y datos posteriores.

---

## Historial

# F03.2 · Revisión de cierre

Confirmar diseño del emblema y controles en ambos temas. Probar lector de pantalla, foco, anuncios, zoom nativo y navegadores adicionales. Esperar CI de la revisión F03.2 y aprobación del propietario. Favicon pendiente de variante oficial. Reservar número para un control tipado propio cuando haga falta. No avanzar a F04 sin aprobación.

---

## Historial

# F03.1 · Pendientes

Revisar [showcase](http://localhost:4200/design-system) con el propietario, ambos temas, jerarquía, contraste y referencia de rojo muestreada. El PNG aportado está sin seguimiento y debe acompañar los archivos en una futura entrega autorizada para que CI pueda verificarlo. Solicitar tamaños optimizados antes de uso comercial. Revisar foco y anuncios con lector de pantalla, zoom de navegador y matriz adicional. Verificar Actions de F03.1 cuando se autorice publicar. Sin avance automático.

---

## Historial

# Cierre de F02 pendiente

- Revisar diff, confirmar controles locales y validar el workflow actualizado en Linux cuando se autorice publicar. El resultado remoto de F02.1 no cubre estos cambios.
- Vigilar migración de dts-resolver y binarios opcionales en plataformas adicionales. Mantener scripts nuevos bloqueados hasta revisar.
- Antes de F03.1 recibir logo original y aprobación. Seguir el [plan visual](../design-system/DESIGN_SYSTEM_PLAN.md).
- Hosting SSR, contratos backend y autenticación siguen pendientes. Ampliar E2E a Firefox y WebKit posteriormente.

---

## Historial

# Revisión de F02.1

- F02.2 sugerida tras aprobación técnica. Revisar avisos de scripts npm y dependencia obsoleta, reproducibilidad Linux y CI cuando se autorice publicar. Automatizar smoke HTTP y verificar hidratación en navegador real.
- Infraestructura pendiente según [opciones SSR](../architecture/FRONTEND_ARCHITECTURE.md). Confirmar dominios, runtime y navegadores.
- F03 requiere logo original LSG y validación de paleta. No iniciada.
- Backend pendiente de verificar, incluidos permisos, cookies, publicación y contratos de proyectos y blog. /admin es un marcador público sin datos ni protección.
- F10 debe resolver almacenamiento temporal, caducidad y número oficial. F12 debe completar proyectos y blog antes de F18.

---

## Historial

# Decisiones pendientes

| Momento | Responsable propuesto | Resolver |
|---|---|---|
| Antes de F02 | Propietario y frontend | Aprobar F01.1, aplicación única, alcance MVP, Angular 22 y npm, destino del repositorio sin remoto y autorización de inicialización local |
| Durante F02 | Infraestructura y frontend | Runtime SSR, dominios de frontend/API, runner de CI, navegadores, parches compatibles y presupuestos iniciales |
| Antes de F03 | Taller y diseño | Logo original, paleta, tipografías y densidad |
| Antes de F05 | Backend y frontend | Contrato versionado, renovación, cookies, CORS, CSRF y permisos |
| Antes de publicar | Taller y backend | Lectura pública, compatibilidad, precio, vigencia de caché, WhatsApp oficial, duración de la lista y permisos de publicación |

## F02 propuesta tras aprobación

Reinspeccionar Git y versiones. Comprobar peers y generar el workspace standalone estricto con routing y CSS en directorio temporal controlado, sin Git anidado ni commits. Comparar archivos antes de integrar en raíz preservando README, reglas, docs y configuración Git. Configurar SSR según infraestructura, npm y lockfile, lint, formato, Vitest, budgets y CI localmente. Verificar instalación reproducible, build, tests y arranque. Actualizar los cuatro informes. No conectar servicios comerciales ni publicar cambios.
