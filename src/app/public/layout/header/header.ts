import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MobileNavigation } from '../mobile-navigation/mobile-navigation';
import { liveLinks } from '../../navigation';

@Component({
  selector: 'lsg-public-header',
  imports: [RouterLink, RouterLinkActive, MobileNavigation],
  template: `<header>
    <div class="bar">
      <a class="brand" routerLink="/" aria-label="Los Santos Garage · Inicio">
        <img
          src="/brand/lsg-logo-96.webp"
          srcset="/brand/lsg-logo-96.webp 96w, /brand/lsg-logo-192.webp 192w"
          sizes="56px"
          width="56"
          height="69"
          alt=""
          loading="eager"
        />
        <span>Los Santos Garage</span></a
      >
      <nav class="hidden md:flex" aria-label="Principal">
        @for (link of links; track link.path) {
          <a
            [routerLink]="link.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z" /></svg
            >{{ link.label }}</a
          >
        }
      </nav>
      <lsg-mobile-navigation class="md:hidden" />
    </div>
  </header>`,
  styles: `
    header {
      background: var(--color-carbon);
      color: var(--color-paper);
      position: relative;
      z-index: var(--layer-sticky);
    }
    .bar,
    .brand,
    nav a {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .bar {
      width: var(--page-width);
      margin: auto;
      justify-content: space-between;
      padding-block: 0.875rem;
    }
    a {
      color: inherit;
      text-decoration: none;
    }
    .brand {
      min-width: 0;
      overflow-wrap: anywhere;
      font: 700 clamp(1.125rem, 3.4vw, 1.75rem)/1 var(--font-display);
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    img {
      width: clamp(2.5rem, 6vw, 3.5rem);
      height: auto;
      flex: none;
    }
    nav a {
      min-height: 2.875rem;
      font-weight: 600;
      padding: 0.5rem 0.25rem;
      border-bottom: 3px solid transparent;
    }
    nav a:hover,
    nav .active {
      border-color: var(--primary);
    }
  `,
})
export class PublicHeader {
  readonly links = liveLinks;
}
