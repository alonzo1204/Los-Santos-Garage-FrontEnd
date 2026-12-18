# Estructura propuesta

F02.1 contiene main.ts, main.server.ts, server.ts, app.ts, app.config.ts, app.routes.ts y app.spec.ts. Las áreas iniciales contienen public/home-page.ts, admin/admin-page.ts, shared/not-found-page.ts y core/server-routes.ts.

Mapa de crecimiento, crear carpetas únicamente con su primer consumidor.

```text
src/
  app/
    app.config.ts
    app.routes.ts
    core/
      server-routes.ts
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
