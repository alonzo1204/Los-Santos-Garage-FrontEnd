import { BUSINESS } from '../../commerce';
import { Component, effect, signal, inject, viewChild, ElementRef, computed } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, timer, switchMap, of, catchError, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MobileNavigation } from '../mobile-navigation/mobile-navigation';
import { liveLinks } from '../../navigation';
import { Quote, bikeParams } from '../../quote';
import { Card } from '../../models';
import { BikePicker } from '../../bike-picker';
@Component({
  selector: 'lsg-public-header',
  imports: [MobileNavigation, RouterLink, RouterLinkActive, BikePicker],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class PublicHeader {
  readonly info = inject(BUSINESS);
  readonly links = liveLinks;
  readonly q = inject(Quote);
  private router = inject(Router);
  readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('motor');
  readonly show = signal(false);
  readonly search = signal('');
  readonly hits = signal<Card[]>([]);
  readonly hint = signal('');
  readonly active = signal(-1);
  readonly expanded = computed(() => !!this.hint() || this.hits().length > 0);
  private requests = new Subject<string>();
  constructor() {
    effect(() => {
      if (this.q.picker()) {
        this.show.set(true);
        this.modal().nativeElement.showModal();
        this.q.picker.set(false);
      }
    });
    this.requests
      .pipe(
        switchMap((s) =>
          s.length < 2
            ? of(null)
            : timer(300).pipe(
                switchMap(() =>
                  this.q.api.list({
                    search: s,
                    limit: '5',
                    ...bikeParams(this.q.bike()),
                    includeUniversal: 'true',
                  }),
                ),
                map((r) => r.data),
                catchError(() => of(false as const)),
              ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        this.hits.set(r || []);
        this.hint.set(
          r === false ? 'Búsqueda no disponible' : r && !r.length ? 'Sin resultados' : '',
        );
      });
  }
  find(s: string) {
    this.close();
    this.search.set(s);
    this.requests.next(s.trim());
  }
  close() {
    this.requests.next('');
    this.active.set(-1);
    this.hits.set([]);
    this.hint.set('');
  }
  move(e: Event, n: number) {
    if (!this.hits().length) return;
    e.preventDefault();
    this.active.set(
      this.active() === -1 && n < 0
        ? this.hits().length - 1
        : (this.active() + n + this.hits().length) % this.hits().length,
    );
  }
  go(slug?: string) {
    const text = this.search().trim();
    const hit = slug || this.hits()[this.active()]?.slug;
    this.close();
    if (hit) void this.router.navigate(['/catalogo', hit]);
    else if (text.length === 1) this.hint.set('Ingresa al menos dos caracteres');
    else
      void this.router.navigate(['/catalogo'], {
        queryParams: {
          search: text || null,
          ...bikeParams(this.q.bike()),
          includeUniversal: this.q.bike() ? 'true' : null,
        },
      });
  }
  picked(saved: boolean) {
    this.modal().nativeElement.close();
    const path = this.router.url.split('?')[0];
    if (path === '/' || path === '/catalogo')
      void this.router.navigate(['/catalogo'], {
        queryParamsHandling: path === '/' ? 'replace' : 'merge',
        queryParams: {
          page: null,
          variantId: null,
          year: null,
          generationId: null,
          motorcycleBrandId: null,
          motorcycleModelId: null,
          ...bikeParams(this.q.bike()),
          includeUniversal: saved ? 'true' : null,
        },
      });
  }
}
