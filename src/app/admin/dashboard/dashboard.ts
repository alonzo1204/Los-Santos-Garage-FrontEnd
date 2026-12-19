import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Session } from '../../core/auth/session';
import { API_BASE } from '../../core/api/config';
import { groups } from '../navigation';
@Component({
  imports: [RouterLink],
  template: ` <h2>Hola, {{ session.user()?.firstName }}</h2>
    <div class="card row">
      <strong>Servicio de API</strong><span role="status">{{ health() }}</span
      ><button (click)="check()" [disabled]="pending()">Comprobar</button>
    </div>
    @if (session.has('products.create', 'products.read')) {
      <button class="primary" routerLink="/admin/productos" [queryParams]="{ nuevo: 1 }">
        Crear producto
      </button>
    }
    @for (group of available(); track group.name) {
      @if (group.items.length) {
        <section class="card">
          <h2>{{ group.name }}</h2>
          <div class="fields">
            @for (item of group.items; track item.key) {
              <a [routerLink]="'/admin/' + item.path">{{ item.title }} →</a>
            }
          </div>
        </section>
      }
    }`,
  styles:
    ':host .fields{margin-top:1rem;gap:.75rem}:host .card a{padding:1rem;background:var(--canvas);color:var(--secondary);font-weight:600;text-decoration:none;border-radius:.45rem}:host .card a:hover{background:var(--info-bg);text-decoration:underline}',
})
export class Dashboard {
  readonly session = inject(Session);
  available() {
    return groups.map((g) => ({
      ...g,
      items: g.items.filter((i) => this.session.has(i.read)),
    }));
  }
  private http = inject(HttpClient);
  private base = inject(API_BASE);
  readonly pending = signal(false);
  readonly health = signal('');
  constructor() {
    this.check();
  }
  check() {
    this.pending.set(true);
    this.health.set('Consultando…');
    this.http.get<{ success: boolean }>(this.base + '/health/ready', { timeout: 8000 }).subscribe({
      next: (r) => {
        this.pending.set(false);
        this.health.set(r.success ? 'Disponible' : 'Sin confirmar');
      },
      error: () => {
        this.pending.set(false);
        this.health.set('Sin conexión confirmada');
      },
    });
  }
}
