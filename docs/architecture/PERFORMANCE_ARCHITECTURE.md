# Performance y mediciones

Las tres rutas cargan una landing diferida. Performance orienta, ECU explica la evaluación y Dyno Lab describe la medición. La página de proyecto puede presentar una ficha técnica publicada con gráfica diferida al entrar en pantalla. Una imagen aprobada aislada no genera muestras.

Run define unidades, origen, protocolo, fecha, condiciones, configuración y puntos. samples descarta RPM inválidas y magnitudes ausentes. peak conserva el cero. difference resta máximos del mismo eje con hasta tres decimales únicamente si coinciden unidad, origen, condiciones, corrección y protocolo. El editor exige RPM positivas y únicas. Los segmentos SVG son guías visuales. Cada punto tiene foco, lectura y fila de tabla.

El laboratorio de desarrollo solo acepta introducción manual y referencias HTTPS. Sus ejemplos automatizados viven en Playwright. No recibe mapas ECU, archivos de clientes ni CSV. Antes de publicar resultados verificar procedencia, condiciones, autorización y separación del DTO interno. [Requisitos Dyno](../api-contracts/PERFORMANCE_DYNO_REQUIREMENTS.md).
