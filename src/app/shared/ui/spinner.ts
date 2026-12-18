import { Component, input } from '@angular/core';
import type { Size } from './types';
@Component({
  selector: 'lsg-spinner',
  template: `<span class="sr-only">{{ label() }}</span>`,
  styles: `
    :host {
      display: inline-block;
      width: 1.5rem;
      aspect-ratio: 1;
      border: 3px solid var(--line);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    :host([data-size='sm']) {
      width: 1rem;
    }
    :host([data-size='lg']) {
      width: 2rem;
    }
    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
  host: { role: 'status', '[attr.data-size]': 'size()' },
})
export class SpinnerComponent {
  readonly label = input('Cargando');
  readonly size = input<Size>('md');
}
