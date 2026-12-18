import { Component, input } from '@angular/core';
import type { Tone } from './types';
@Component({
  selector: 'lsg-alert',
  template: `<strong>{{ title() }}</strong> <ng-content />`,
  styles: `
    :host {
      display: block;
      padding: 1rem;
      border-radius: var(--radius-md);
      border-inline-start: 4px solid var(--tone);
      background: var(--tint);
      color: var(--tone);
      font-size: 0.9375rem;
    }
    strong {
      display: block;
    }
  `,
  host: { '[attr.data-tone]': 'tone()', '[attr.role]': 'announce()' },
})
export class AlertComponent {
  readonly title = input.required<string>();
  readonly tone = input<Tone>('info');
  readonly announce = input<'status' | 'alert' | null>(null);
}
