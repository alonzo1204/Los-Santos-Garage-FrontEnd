import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  template:
    '<main class="p-4"><h1>Administración no disponible</h1><a routerLink="/">Volver al inicio</a></main>',
})
export class AdminPage {}
