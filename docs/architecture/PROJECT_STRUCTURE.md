# Estructura del frontend

En F04.1 el arranque permanece en src/main.ts, main.server.ts y server.ts. app.ts conserva el outlet raíz. app.routes.ts separa Public y Admin y preview.routes.dev.ts habilita la demostración solo en desarrollo. public/brand y public/art en la raíz del repositorio contienen los recursos estáticos.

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
      navigation.ts
      public-layout.spec.ts
      pages/
        home/
        not-found/
      layout/
        public-layout/
        header/
        mobile-navigation/
        footer/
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
tests/
  navigation.e2e.mjs
  public.e2e.mjs
  showcase.e2e.mjs
  smoke.test.mjs
docs/
```

- app compone rutas y proveedores. core contiene configuración pública validada e infraestructura transversal. shared no importa áreas ni conoce DTO privados.
- Cada área depende de core y shared. Evitar dependencias entre áreas y entre detalles internos de funcionalidades. Compartir una capacidad de dominio explícita solo ante reutilización comprobada.
- pages coordina navegación y estado. ui recibe modelos y emite eventos. data-access contiene cliente, DTO y mapeos. models define tipos de dominio si aportan semántica. Mantener contratos generados separados del código manual.
- Colocar pruebas *.spec.ts junto a su unidad. Ejemplo de nombres futuros en catálogo, catalog-page.ts y catalog-api.ts. Revisar ciclos e importaciones privadas en cada PR.
