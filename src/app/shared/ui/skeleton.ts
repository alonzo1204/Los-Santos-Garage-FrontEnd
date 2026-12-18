import { Component, input } from '@angular/core';

@Component({
  selector: 'lsg-skeleton',
  template: ``,
  styles: `
    :host {
      display: block;
      height: 0.875rem;
      border-radius: var(--radius-sm);
      background: var(--line);
      animation: pulse 1.4s ease-in-out infinite alternate;
    }
    :host([data-shape='circle']) {
      border-radius: 50%;
      width: 3rem;
      height: 3rem;
    }
    @keyframes pulse {
      to {
        opacity: 0.45;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
  host: { 'aria-hidden': 'true', '[attr.data-shape]': 'shape()' },
})
export class SkeletonComponent {
  readonly shape = input<'line' | 'circle'>('line');
}
