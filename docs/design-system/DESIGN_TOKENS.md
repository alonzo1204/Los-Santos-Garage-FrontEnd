# Tokens · F03.2

La fuente editable es [tokens.css](../../src/styles/tokens.css). [styles.css](../../src/styles.css) carga Tailwind 4 con Preflight, tokens, base y utilidades generadas desde src/app. [base.css](../../src/styles/base.css) reúne fuentes, foco, estilos elementales y mapeo de tonos. Los componentes consumen variables semánticas. Los valores siguientes son referencia para revisión.

| Primitivo | Valor | Aplicación |
|---|---|---|
| Racing Red | #D40101 | Acción principal, ajustado desde #D71920 tras muestrear el original |
| Carbon Black | #0D0D0D | Texto y navegación |
| Graphite | #202020 | Acción secundaria pública |
| Titanium | #A1A1AA | Detalles sobre oscuro. Evitar texto en blanco sobre titanio |
| Pure White | #FFFFFF | Superficie y texto en acciones oscuras |

## Semántica

- canvas, surface, ink, muted, line y border separan fondo, contenido, líneas decorativas y controles. No delimitar campos con line.
- primary, secondary, on-action y danger distinguen acción de marca, alternativa y destrucción. error es independiente de primary. Cada tono success, info, warning y error tiene un fondo asociado. data-tone asigna tone y tint a insignias y alertas.
- focus usa anillo azul con separación blanca. disabled y disabled-text acompañan al atributo nativo. hover y active controlan brillo. duration y ease definen la transición. La preferencia de movimiento reducido anula duración y animaciones de carga.
- Tema público por defecto. Aplicar data-theme="admin" al contenedor para cambiar canvas, secondary, title, gap y control. Compartir colores semánticos. Usar las utilidades enlazadas con @theme inline, por ejemplo bg-canvas y text-ink.
- Espaciado base 0,25rem. gap de tarjeta 6 unidades públicas y 4 administrativas. control de 46 y 44 px respectivamente con raíz de 16 px. Radios 4, 8 y 16 px. shadow-sm para elevación discreta. Capas sticky 10 y overlay 20.
- Inter 400/600/700, Barlow Condensed 700. Interlíneas 1,5 y 1,1. Breakpoints mobile first sm 40rem, md 48rem, lg 64rem y xl 80rem. Permitir ajuste intrínseco al ampliar texto.

## Contraste medido

Sobre blanco, carbón 19,44:1, secundario público 16,29:1, rojo 5,52:1, texto atenuado 7,26:1, peligro 8,02:1, foco 6,33:1 y borde de control 4,83:1. Sobre sus fondos, éxito 6,59:1, advertencia 7,34:1, error 7,21:1 e información 7,61:1. Verificar también estados dinámicos y contextos nuevos. Estas mediciones no certifican WCAG.

## Interacción

Se conserva Racing Red #D40101. Hover y active aplican brillo 90 % y 78 % sobre el botón completo. Chromium verificó ambos filtros en Public y Admin. Se comprueba el contraste calculado de texto y bordes en reposo, también con controles deshabilitados. Revisar visualmente las composiciones de filtros y el anillo de foco con zoom y alto contraste. El indicador de carga usa currentColor y se detiene con movimiento reducido.

## Macroprompt 02

Mantener #D40101 como acción e identidad. Usar rojo más luminoso para texto sobre carbón, superficies neutras y Barlow Condensed para títulos. Inter se reserva para lectura y controles. El catálogo carga MatProgressBar con progress-bar-overrides de Angular Material 22.3.4 y variables --primary y --line. CDK de la misma versión acompaña al componente. No se aplican resets Material globales ni selectores MDC internos.

## Aplicación comercial

Reutilizar --primary para CTA y cortes de sección, --color-graphite para paneles, --color-titanium para detalles decorativos, --font-display para títulos y precios y --page-width para la caja pública. El comparador conserva el control nativo de rango. No se añade una segunda paleta.
