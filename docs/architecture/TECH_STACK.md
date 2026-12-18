# Stack de F02.1

Instalación comprobada el 18-12-2026. Versiones directas exactas en [package.json](../../package.json) y árbol en package-lock.json. Angular 22.3.4, CLI/build/SSR 22.3.2, Express 5.3.0, TS 6.0.3, RxJS 7.8.2, Vitest 4.1.12 y jsdom 29.1.1. ESLint 10.17.0, angular-eslint 22.8.0, typescript-eslint 8.76.0 y Prettier 3.10.3. Forms, CDK, Tailwind y Playwright se difieren hasta su primer uso.

| Selección | Motivo y comprobación |
|---|---|
| Node 24 LTS y npm 11 | Node local 24.19.0 satisface ^24.15.0 de Angular 22 y >=22.9.0 de [npm 11.17.0](https://raw.githubusercontent.com/npm/cli/v11.17.0/package.json). Mantener npm por reproducibilidad con npm ci. |
| Angular y CLI 22.x, TypeScript 6.0.x, RxJS 7.8.x | La [matriz oficial](https://angular.dev/reference/versions) exige TS >=6.0 y <6.1 y admite RxJS ^7.4.0. Activar strict y strictTemplates. Revalidar [soporte](https://angular.dev/reference/releases) antes de fijar las versiones. |
| Standalone, Router, Signals y Reactive Forms 22 | Rutas diferidas, estado local derivado y formularios tipados. RxJS para flujos asíncronos. Sin NgRx. |
| @angular/ssr 22 | [Renderizado híbrido](https://angular.dev/guide/ssr) con HTML público indexable si hay runtime Node. Revisar infraestructura antes de activarlo. |
| CDK 22 y [Tailwind CSS](https://angular.dev/guide/tailwind) 4.x | F03, utilidades basadas en tokens con PostCSS 8 y plugin Tailwind 4. Añadir CDK solo al necesitar foco, overlays o accesibilidad. Validar navegadores objetivo. |
| [Vitest](https://angular.dev/guide/testing) 4.x y [Playwright](https://playwright.dev/docs/intro) 1.x | Preferir el runner del CLI 22 y su DOM de pruebas. Confirmar peer de @angular/build antes de fijar Vitest. Playwright admite la línea 24 actualizada. Incorporar navegadores al primer flujo en F04. |
| [ESLint 10](https://eslint.org/docs/latest/use/migrate-to-10.0.0), [angular-eslint 22](https://raw.githubusercontent.com/angular-eslint/angular-eslint/v22.0.0/packages/angular-eslint/package.json), typescript-eslint 8 y Prettier 3 | Node 24 admitido. Configuración plana, reglas de TS y plantillas separadas del formato. Comprobar soporte de TS 6 en el minor del parser. |
| [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) | Propuesta de intercambio por soporte de esquemas. Adoptar la versión publicada por backend si difiere. Sin generador hasta contar con contrato. |
| GitHub Actions, [checkout](https://github.com/actions/checkout) y [setup-node](https://github.com/actions/setup-node) v7 | Fijar SHA de release estable verificada, permisos mínimos de lectura y misma versión Node en CI y desarrollo. Confirmar runner compatible. |

Para actualizaciones consultar engines y peerDependencies de las versiones exactas con npm view, verificar parches de seguridad, resolver sin force ni legacy-peer-deps y comprobar npm ls, npm ci, pruebas y compilación limpia. Replantear la combinación ante incompatibilidades. Excluir previews, RC, nightly y paquetes sin uso.
