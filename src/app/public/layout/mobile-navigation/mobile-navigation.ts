import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationStart,
  NavigationSkipped,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { liveLinks } from '../../navigation';
import { ButtonComponent } from '../../../shared/ui/button';
@Component({
  selector: 'lsg-mobile-navigation',
  imports: [ButtonComponent, RouterLink, RouterLinkActive],
  host: {
    '(document:keydown.escape)': 'cancel()',
    '(window:resize)': 'closeOnDesktop()',
    '(focusout)': 'onFocusOut($event)',
  },
  template: ` <button
      lsgButton
      variant="secondary"
      #trigger
      aria-controls="mobile-links"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="open() ? 'Cerrar menú' : 'Abrir menú'"
      (click)="open.set(!open())"
    >
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path [attr.d]="open() ? 'M5 5L19 19M5 19L19 5' : 'M2 5H22M2 12H22M2 19H22'" />
      </svg>
    </button>
    <nav id="mobile-links" aria-label="Principal móvil" [hidden]="!open()">
      @for (link of links; track link.path) {
        <a
          [routerLink]="link.path"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
          [routerLinkActiveOptions]="{ exact: true }"
          >{{ link.label }}</a
        >
      }
    </nav>`,
  styles: `
    button {
      width: 2.875rem;
      padding: 0;
    }
    nav {
      position: absolute;
      top: 100%;
      inset-inline: 0;
      max-height: 65dvh;
      overflow: auto;
      padding: 0.5rem 6%;
      background: var(--color-graphite);
      border-top: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
    }
    a {
      display: flex;
      align-items: center;
      min-height: 3rem;
      color: var(--color-paper);
      text-decoration: none;
      padding-inline: 1rem;
    }
    .active {
      border-left: 4px solid var(--primary);
    }
  `,
})
export class MobileNavigation {
  readonly links = liveLinks;
  readonly open = signal(false);
  private readonly host = inject(ElementRef<HTMLElement>);
  onFocusOut(event: FocusEvent) {
    if (
      event.relatedTarget instanceof Node &&
      !this.host.nativeElement.contains(event.relatedTarget)
    )
      this.open.set(false);
  }
  private readonly trigger = viewChild.required('trigger', { read: ElementRef<HTMLButtonElement> });
  constructor() {
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (event instanceof NavigationSkipped) this.cancel();
        if (event instanceof NavigationStart) this.open.set(false);
      });
  }
  cancel() {
    if (this.open()) {
      this.open.set(false);
      this.trigger().nativeElement.focus();
    }
  }
  closeOnDesktop() {
    if (this.open() && !this.trigger().nativeElement.getClientRects().length) this.open.set(false);
  }
}
