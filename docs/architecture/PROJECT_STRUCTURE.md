# Estructura del frontend

En F04.2–F07 el arranque permanece en src/main.ts, main.server.ts y server.ts. app.ts conserva el outlet raíz. app.routes.ts separa Public y Admin y preview.routes.dev.ts habilita la demostración solo en desarrollo. public/brand y public/art en la raíz del repositorio contienen los recursos estáticos.

Mapa de crecimiento, crear carpetas únicamente con su primer consumidor.

```text
src/
  app/
    app.config.ts
    app.routes.ts
    core/
      server-routes.ts
      api/config.ts
      auth/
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
      navigation.ts
      layout/
      login/
      dashboard/
      catalog/
        api.ts
        fields.ts
        filters.ts
        picker.ts
        catalog.ts
        editor.ts
  styles/
    tokens.css
tests/
  admin.e2e.mjs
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

El catálogo administrativo agrupa motocicletas y productos en un único módulo de carga diferida. navigation.ts registra destinos y permisos. Los formularios tipados consumen una lista explícita de campos de cada recurso. La tabla, los filtros y los selectores reutilizan el mismo cliente HTTP privado. Los componentes públicos no importan ese cliente. El selector separa la selección jerárquica de las opciones paginadas. Para llevarlo a Public habrá que adaptar su fuente y permisos a los contratos públicos.

## Macroprompt 02

src/app/public agrupa public.routes.ts, models.ts, store-api.ts, seo.ts, quote.ts, bike-picker.ts y card.ts. layout/header coordina búsqueda y navegación. pages/home, catalog, detail y quotation separan la portada, los filtros, la ficha y la preparación de mensajes. shop.css se limita al host público. El tema Material del catálogo se compila en catalog.scss. src/main.server.ts aporta configuración de lectura y src/server.ts permite GET públicos de mismo origen. Las pruebas comerciales viven en store.spec.ts y tests/store.e2e.mjs.

## Área comercial

- src/app/public/commerce.ts centraliza configuración y modelos. editorial contiene CommercialPage, Story, Stories y Questions.
- src/app/preview/cms.ts y settings.ts forman el laboratorio CSR de desarrollo.
- src/app/core/media.ts comparte la validación de URLs. admin/catalog/upload.ts controla selección y envío en la ficha.
- tests/catalog-read.mjs y local-catalog.mjs son controles voluntarios contra la muestra local. Las capturas permanecen en .angular/review/macro03.
