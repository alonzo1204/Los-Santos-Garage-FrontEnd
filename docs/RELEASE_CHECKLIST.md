# Checklist previo a lanzamiento

- [ ] Propietario aprueba textos, oferta, fotos, horario, ubicación, condiciones, contactos y dominio.
- [ ] Separar catálogo real de demostraciones y auditar precios, visibilidad, moneda y compatibilidad.
- [ ] Backend entrega CMS mínimo, autorización de publicación, proyección pública de proyectos y contenido técnico.
- [ ] Activar Storage en entorno autorizado, probar subida, edición y eliminación con limpieza verificable.
- [ ] Validar sesiones reales, permisos, renovación, CSRF, cookies, cierre y auditoría sin datos sensibles.
- [ ] Probar WhatsApp empresarial en dispositivos reales sin envíos automáticos.
- [ ] Revisar hosting SSR, HTTPS, proxy, hosts, CSP, caché, logs, health, alertas y rollback.
- [ ] Aprobar dominio, canonical, robots, sitemap y validación de datos estructurados sin indexar áreas privadas.
- [ ] Verificar teclado, contraste, zoom, lector de pantalla, Safari/WebKit y Firefox. Medir LCP ≤ 2.5 s, INP ≤ 200 ms y CLS ≤ 0.1 con evidencia representativa.
- [ ] Verificar CI del nuevo commit cuando el propietario autorice su publicación. Revisar [evidencia local](handoff/TEST_RESULTS.md).

Los módulos P1 de órdenes e inventario deben permanecer inaccesibles mientras no existan contratos y pruebas de consistencia.
