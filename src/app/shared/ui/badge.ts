import { Component, input } from '@angular/core';
import type { Tone } from './types';
@Component({
  selector: 'lsg-badge',
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: calc(2 * var(--spacing));
      border-radius: 999px;
      padding: 0.3125rem 0.75rem;
      background: var(--tint);
      color: var(--tone);
      font-size: 0.8125rem;
      font-weight: var(--font-weight-semibold);
    }
    :host::before {
      content: '';
      width: 0.45rem;
      aspect-ratio: 1;
      border-radius: 50%;
      background: currentColor;
    }
  `,
  host: { '[attr.data-tone]': 'tone()' },
})
export class BadgeComponent {
  readonly tone = input<Tone>('info');
}
