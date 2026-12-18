# Plan del sistema visual

## F03.1 · Revisión técnica y visual

Logo recibido. Consultar [marca](BRAND_GUIDELINES.md), [tokens](DESIGN_TOKENS.md) y [componentes](COMPONENT_GUIDELINES.md) para las decisiones vigentes. La propuesta inicial queda como antecedente. La referencia roja actual es #D40101. Siete componentes y una demostración exclusiva de desarrollo permiten comparar los temas.

## F03.2 · Pendiente de aprobación

Se integraron WebP, formularios tipados, botones con carga y axe-core en la página interna. Validar visualmente el emblema y los estados de formulario, realizar revisión manual con lector de pantalla y zoom y confirmar CI de esta revisión. Ver [propuesta de layouts](../architecture/LAYOUT_ARCHITECTURE.md). No iniciar F04 sin autorización.

## Historial de planificación

Public debe ayudar a reconocer una pieza y consultar desde el móvil. Admin debe facilitar lectura repetida, comparación y edición con teclado. Compartir semántica y variar densidad y jerarquía por área. Sin componentes definitivos en F01.

## Tokens para F03

Separar valores base, alias semánticos y usos de componente. Publicar variables CSS y mapearlas a utilidades Tailwind sin duplicar valores. Ejemplo de relación, red-600 → action-primary → button-background.

| Familia | Propuesta provisional |
|---|---|
| Color | Primary #D71920, background #0D0D0D, surface #202020, secondary #A1A1AA, white #FFFFFF. Validar contra logo original |
| Tipografía | Sans de sistema inicialmente, títulos deportivos en Public tras revisar licencia y carga. Cuerpo 1rem con interlínea 1.5 y cifras tabulares en Admin |
| Espaciado | Base 4px, escala 1, 2, 3, 4, 6, 8 y 12 unidades. Menos separación en tablas sin reducir área táctil |
| Bordes y sombras | Línea 1px, radios 4 y 8px, elevación baja y flotante. Separación perceptible sin depender de sombra |
| Estados | info, success, warning, danger, focus, hover, pressed, disabled y loading. Combinar texto, icono y color |
| Breakpoints | Base móvil, sm 40rem, md 48rem, lg 64rem y xl 80rem. Ajustar según quiebres reales de contenido |

## Criterios de revisión

Medir contraste de cada combinación en ambos temas. Objetivo [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) con 4.5 a 1 en texto normal, 3 a 1 en texto grande y controles relevantes. Reservar rojo para acentos y acciones verificadas. Foco visible sin ocultamiento, etiquetas persistentes, navegación semántica, movimiento reducido y objetivos táctiles preferidos de 44px. Probar a 320px y con zoom. Validar primero buscador, selector de moto, llamada a WhatsApp y formulario administrativo con errores.

## Entrada a F03.1 pendiente de aprobación

1. Recibir logo original LSG, confirmar variantes, derechos, tamaños y fondos. Verificar colores con el archivo fuente antes de fijar tokens.
2. Revisar licencia, legibilidad y carga de fuentes. Mapear tokens CSS semánticos a Tailwind 4 en F03 y medir contraste, foco y peso antes de aceptar la paleta.
3. Definir contratos de botón, campo, enlace y mensajes compartidos. Probar teclado, etiquetas y estados en ambas áreas. Public prioriza fotografía y consulta móvil, Admin prioriza jerarquía, densidad y precisión. Evaluar CDK solo para una necesidad concreta de interacción.

F02.2 deja esta secuencia documentada. No incorpora activos, Tailwind, CDK ni componentes visuales.
