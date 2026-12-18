import { Component, input } from '@angular/core';

@Component({
  selector: 'lsg-card',
  template: `<ng-content />`,
  styles: `
    :host {
      display: block;
      min-width: 0;
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      background: var(--surface);
      padding: var(--gap);
    }
    :host([data-elevated='true']) {
      box-shadow: var(--shadow-sm);
    }
  `,
  host: { '[attr.data-elevated]': 'elevated()' },
})
export class CardComponent {
  readonly elevated = input(false);
}
