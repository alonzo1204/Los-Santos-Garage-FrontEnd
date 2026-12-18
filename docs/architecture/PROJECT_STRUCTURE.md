# Estructura propuesta

Mapa futuro, crear carpetas únicamente con su primer consumidor.

```text
src/
  app/
    app.config.ts
    app.routes.ts
    app.routes.server.ts
    core/
      config/
      http/
    shared/
      ui/
      util/
    public/
      public.routes.ts
      layout/
      features/
        catalog/
          pages/
          ui/
          data-access/
          models/
        quote/
        workshop/
    admin/
      admin.routes.ts
      layout/
      auth/
      features/
        motorcycles/
        products/
        content/
  styles/
    tokens.css
e2e/
  public/
  admin/
docs/
```

- app compone rutas y proveedores. core contiene configuración pública validada e infraestructura transversal. shared no importa áreas ni conoce DTO privados.
- Cada área depende de core y shared. Evitar dependencias entre áreas y entre detalles internos de funcionalidades. Compartir una capacidad de dominio explícita solo ante reutilización comprobada.
- pages coordina navegación y estado. ui recibe modelos y emite eventos. data-access contiene cliente, DTO y mapeos. models define tipos de dominio si aportan semántica. Mantener contratos generados separados del código manual.
- Colocar pruebas *.spec.ts junto a su unidad. Ejemplo de nombres futuros en catálogo, catalog-page.ts y catalog-api.ts. Revisar ciclos e importaciones privadas en cada PR.
