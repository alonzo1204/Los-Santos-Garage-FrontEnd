import { Seo } from '../../seo';
import { Mini } from '../../quotation/mini';
import { Quote } from '../../quote';
import {
  isDevMode,
  OnDestroy,
  Component,
  inject,
  viewChild,
  ElementRef,
  afterNextRender,
  Injector,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PublicHeader } from '../header/header';
import { PublicFooter } from '../footer/footer';

@Component({
  selector: 'lsg-public-layout',
  imports: [RouterOutlet, PublicHeader, PublicFooter, Mini],
  template: ` <a class="skip" href="#contenido" (click)="$event.preventDefault(); content.focus()"
      >Saltar al contenido</a
    >
    <lsg-public-header />
    @if (dev) {
      <p class="demo">
        Desarrollo · En publicaciones DEMO, precios, disponibilidad y fotos son simulados.
      </p>
    }
    <main tabindex="-1" id="contenido" #content><router-outlet /></main>
    <lsg-public-footer />
    @if (quote.general && !quote.mini() && home) {
      <a
        class="float"
        [href]="quote.general"
        rel="noreferrer"
        aria-label="WhatsApp de Los Santos Garage"
        >WhatsApp ↗</a
      >
    }
    @if (quote.mini()) {
      <lsg-mini />
    }`,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100svh;
      --page-width: min(92%, 86rem);
    }
    .demo {
      padding: 0.5rem;
      text-align: center;
      color: white;
      background: var(--color-graphite);
      font-size: 0.8rem;
    }
    .float {
      position: fixed;
      right: 1rem;
      bottom: 1rem;
      padding: 0.8rem;
      background: var(--color-graphite);
      color: white;
      border-left: 4px solid var(--primary);
    }
    @media (max-width: 60rem) {
      .float {
        display: none;
      }
    }
    :host:has(dialog[open]) .float {
      display: none;
    }
    main {
      display: grid;
      flex: 1;
      grid-template-columns: minmax(0, 1fr);
      background: var(--surface);
      outline-offset: -4px;
    }
    router-outlet {
      display: none;
    }
    .skip {
      position: absolute;
      z-index: 100;
      inset: 1rem auto auto 1rem;
      transform: translateY(-160%);
      background: var(--surface);
      padding: 1rem;
      border-radius: var(--radius-sm);
    }
    .skip:focus {
      transform: none;
    }
  `,
})
export class PublicLayout implements OnDestroy {
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  readonly quote = inject(Quote);
  readonly dev = isDevMode();
  get home() {
    return this.router.url === '/';
  }
  private router = inject(Router);
  private seo = inject(Seo);
  ngOnDestroy() {
    this.seo.clear();
  }
  constructor() {
    const router = inject(Router),
      injector = inject(Injector);
    let initial = !router.navigated;
    router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (!(event instanceof NavigationEnd)) return;
      const path = event.urlAfterRedirects.split(/[?#]/)[0];
      if (!path.startsWith('/catalogo/'))
        this.seo.page(path, event.urlAfterRedirects.includes('?'));
      if (!initial) afterNextRender(() => this.content().nativeElement.focus(), { injector });
      initial = false;
    });
  }
}
