import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from './models';
import { Quote, price, available, fitLabel } from './quote';
@Component({
  selector: 'lsg-card',
  imports: [RouterLink],
  template: ` @let p = product();
    <article>
      <a [routerLink]="['/catalogo', p.slug]"
        ><div class="photo">
          @if (p.image && !failed) {
            <img
              [src]="p.image.url"
              [alt]="p.image.altText || p.title"
              [loading]="priority() ? 'eager' : 'lazy'"
              [attr.fetchpriority]="priority() ? 'high' : 'auto'"
              width="360"
              height="300"
              referrerpolicy="no-referrer"
              (error)="failed = true"
            />
          } @else {
            <span>LSG <small>Sin imagen</small></span>
          }
        </div>
        <small>{{ p.brand?.name }} {{ p.category.name }}</small>
        <h3>{{ p.title }}</h3></a
      >
      <p>{{ available[p.availability] }}</p>
      <p>{{ fit(p) }}</p>
      <div>
        <strong>{{ price(p) }}</strong>
        @if (p.salePrice && p.regularPrice && !p.priceOnRequest) {
          <del>{{ p.regularPrice }}</del>
        }
      </div>
      <button class="plain" [disabled]="q.loading()" (click)="q.add(p)">+ Cotizar</button>
    </article>`,
  styles: `
    :host {
      min-width: 0;
    }
    article {
      display: flex;
      flex-direction: column;
      height: 100%;
      gap: 0.45rem;
      border-bottom: 2px solid var(--line);
      padding-bottom: 1rem;
    }
    a {
      color: inherit;
      text-decoration: none;
      flex: 1;
    }
    h3 {
      font: 650 1.08rem/1.4 var(--font-sans);
    }
    a:hover h3 {
      text-decoration: underline;
    }
    .photo {
      aspect-ratio: 1.2;
      background: #f2f2f3;
      border-top: 3px solid var(--color-graphite);
      display: grid;
      place-items: center;
      margin-bottom: 1rem;
      overflow: hidden;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      transition: transform 0.2s;
    }
    article:hover .photo {
      border-color: var(--primary);
    }
    a:hover img {
      transform: scale(1.035);
    }
    span {
      font: 700 3rem var(--font-display);
      text-align: center;
      color: #626269;
    }
    small {
      display: block;
      color: var(--muted);
      font: 500 0.8rem/1.6 var(--font-sans);
    }
    p,
    del {
      font-size: 0.83rem;
      color: var(--muted);
    }
    strong {
      font: 700 1.55rem var(--font-display);
    }
  `,
})
export class ProductCard {
  readonly priority = input(false);
  readonly product = input.required<Card>();
  readonly q = inject(Quote);
  readonly price = price;
  readonly available = available;
  readonly fit = fitLabel;
  failed = false;
}
