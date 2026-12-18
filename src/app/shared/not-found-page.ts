import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  template: '<h1>Página no encontrada</h1><a routerLink="/">Volver al inicio</a>',
})
export class NotFoundPage {}
