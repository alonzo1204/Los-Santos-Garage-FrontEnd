import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  template: `<div>
    <p>Error 404</p>
    <h1>Página no encontrada</h1>
    <a routerLink="/">Volver al inicio</a>
  </div>`,
  styles: `
    :host {
      display: grid;
      place-items: center;
      padding: 3rem 6%;
      text-align: center;
    }
    p {
      color: var(--primary);
      font-weight: 700;
    }
    h1 {
      font-size: clamp(2.5rem, 6vw, 5rem);
      margin-block: 1rem 2rem;
    }
    a {
      display: inline-block;
      padding: 0.875rem 1.25rem;
      border-radius: var(--radius-md);
      color: var(--on-action);
      background: var(--primary);
      text-decoration: none;
      font-weight: 600;
    }
  `,
})
export class NotFoundPage {}
