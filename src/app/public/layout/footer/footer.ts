import { BUSINESS } from '../../commerce';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { liveLinks } from '../../navigation';
@Component({
  selector: 'lsg-public-footer',
  imports: [RouterLink, RouterLinkActive],
  template: ` <footer>
    <div class="bar">
      <div class="signature"><i aria-hidden="true"></i>Los Santos Garage</div>
      <nav aria-label="Pie de página">
        @for (link of links; track link.path) {
          <a
            [routerLink]="link.path"
            routerLinkActive="active"
            ariaCurrentWhenActive="page"
            [routerLinkActiveOptions]="{ exact: true }"
            >{{ link.label }}</a
          >
        }
      </nav>
      <div>
        {{ info.hours }} {{ info.address }} {{ info.telephone }} {{ info.email }}
        @for (l of linksOut; track l.url) {
          <a [href]="l.url" rel="noreferrer">{{ l.name }} ↗</a>
        }
      </div>
    </div>
  </footer>`,
  styles: `
    footer {
      background: var(--color-graphite);
      color: var(--color-paper);
    }
    .bar,
    .signature,
    nav {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .bar {
      width: var(--page-width);
      margin: auto;
      justify-content: space-between;
      padding-block: 1.5rem;
    }
    .signature {
      font: 700 1.25rem var(--font-display);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      gap: 0.625rem;
    }
    i {
      width: 1.5rem;
      height: 1rem;
      background: repeating-linear-gradient(90deg, var(--primary) 0 5px, transparent 5px 8px);
      transform: skew(-20deg);
    }
    a {
      display: grid;
      align-items: center;
      min-height: 2.75rem;
      color: inherit;
      font-size: 0.875rem;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
  `,
})
export class PublicFooter {
  readonly info = inject(BUSINESS);
  readonly linksOut = [...this.info.social, ...this.info.legal];
  readonly links = liveLinks;
}
