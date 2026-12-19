import { STORE_URL } from './app/public/store-api';
import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { serverRoutes } from './app/core/server-routes';

const config = mergeApplicationConfig(appConfig, {
  providers: [
    {
      provide: STORE_URL,
      useFactory: () => process.env['LSG_PUBLIC_API'] || 'http://127.0.0.1:3000/api/v1',
    },
    provideServerRendering(withRoutes(serverRoutes)),
  ],
});
export default (context: BootstrapContext) => bootstrapApplication(App, config, context);
