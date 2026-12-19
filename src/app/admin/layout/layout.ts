import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  ActivatedRoute,
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  NavigationEnd,
  NavigationError,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Session } from '../../core/auth/session';
import { groups } from '../navigation';
@Component({
  imports: [RouterLink, RouterOutlet, RouterLinkActive, NgTemplateOutlet],
  templateUrl: './layout.html',
  styleUrls: ['./layout.css', './controls.css'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'desk', 'data-theme': 'admin' },
})
export class Layout {
  readonly session = inject(Session);
  readonly groups = groups;
  readonly icons: Record<string, string> = {
    makes: 'M12 3 3 7v5q1 6 9 10 8-4 9-10V7Z M8 12l3 3 5-6',
    segments: 'M3 4h18v4H3zM3 12h8v8H3zM15 12h6v8h-6z',
    models:
      'M8 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 16l4-6h7l-4 6H5M19 16 15 5h-3M9 10H5',
    generations: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5M8 15h3',
    variants: 'M5 3v18M5 6h12v5M5 16h12v5M14 9l3 3 3-3',
    products: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
    brands: 'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    categories: 'M3 4h7l3 3h8v13H3zM3 11h18',
    listings: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  };
  readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly compact = signal(false);
  readonly error = signal(false);
  readonly label = signal('');
  readonly section = signal('');
  signOut() {
    if (window.confirm('¿Cerrar sesión y descartar cambios sin guardar?')) this.session.logout();
  }
  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationError) this.error.set(true);
      if (event instanceof NavigationEnd) {
        const child = this.route.snapshot.firstChild;
        this.label.set(child?.data['label'] ?? '');
        this.section.set(
          child?.params['id']
            ? 'Productos'
            : event.urlAfterRedirects.startsWith('/admin/motos/')
              ? 'Motocicletas'
              : '',
        );
        this.error.set(false);
      }
    });
  }
}
