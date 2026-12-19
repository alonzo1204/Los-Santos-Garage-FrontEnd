import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  template:
    '<p>Comprueba el enlace o solicita acceso al responsable del taller.</p><a routerLink="/admin">Ir a mis módulos</a>',
})
export class AdminPage {}
