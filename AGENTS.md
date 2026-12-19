# Los Santos Garage | Reglas permanentes

LSG convierte visitas al taller multimarca en consultas por WhatsApp. Public es anónimo y Admin es privado. Consultar README, alcance, fase y los cuatro informes de handoff antes de editar.

- Limitar cada cambio a la solicitud autorizada. No avanzar de fase por iniciativa propia. No hacer commit ni push sin autorización explícita.
- Mantener Angular standalone por funcionalidad, rutas diferidas y separación Public/Admin. Core para infraestructura, shared para elementos independientes. Evitar ciclos, estado global injustificado y abstracciones sin consumidor.
- Nombres técnicos en inglés, archivos en kebab-case, tipos en PascalCase y funciones en camelCase. TypeScript y plantillas estrictos. Usar unknown y estrechamiento ante entradas externas. Justificar cualquier excepción a la prohibición de any.
- Separar presentación, estado y HTTP. Respetar mobile first, WCAG 2.2 AA, renderizado por ruta y presupuestos de rendimiento.
- El backend decide reglas y permisos. No modificarlo sin autorización explícita. Verificar contrato y versión antes de integrar. Registrar faltantes y marcar mocks provisionales, aislados de producción.
- Nunca exponer secretos, credenciales ni datos privados en código, HTML, caché, logs, fixtures o informes. No persistir tokens por defecto. Aplicar la estrategia de seguridad y verificar permisos en servidor.
- Añadir pruebas de comportamiento y regresión según riesgo. Ejecutar controles disponibles y revisar el diff. Nunca ocultar errores de compilación o pruebas ni declarar ejecuciones inexistentes. Anotar bloqueos y controles omitidos.
- Mantener Markdown y enlaces al día. Tras **cada implementación** actualizar obligatoriamente los cuatro archivos de docs/handoff, incluso si queda trabajo pendiente.

| Archivo | Contenido mínimo |
|---|---|
| CURRENT_STATUS.md | Fase, estado efectivo y siguiente paso permitido |
| LATEST_IMPLEMENTATION.md | Alcance, archivos, motivos y exclusiones |
| TEST_RESULTS.md | Comandos, resultados reales, fallos y omisiones |
| PENDING_REVIEW.md | Decisiones, dependencias, riesgos y responsables propuestos |

## Entregas agrupadas

Cuando el propietario autorice varias fases, ejecutarlas en secuencia con comprobaciones internas tras cada módulo. Continuar el trabajo independiente si otra operación depende de seguridad, permisos, integridad de datos o infraestructura. Detener solo la operación afectada y registrar su motivo. Resolver las decisiones menores reversibles sin pausar, anotando decisiones y supuestos. Diferenciar código implementado, evidencia contractual simulada y verificación real. Actualizar los cuatro handoffs antes de la revisión consolidada.
