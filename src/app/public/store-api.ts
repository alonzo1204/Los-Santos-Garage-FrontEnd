import {
  inject,
  Injectable,
  InjectionToken,
  TransferState,
  makeStateKey,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { of, throwError, map, tap, Observable, expand, reduce, EMPTY } from 'rxjs';
import { API_BASE } from '../core/api/config';
import { Reference, Page, Card, Detail, Success, Fit } from './models';
export const STORE_URL = new InjectionToken<string>('Public API');
export type Params = Record<string, string>;
export const levels = ['brands', 'models', 'generations', 'variants'] as const;
export type Level = (typeof levels)[number];
export interface BikeNode extends Reference {
  yearFrom?: number;
  yearTo?: number | null;
  brandId?: string;
  modelId?: string;
  generationId?: string;
}
export const slugOK = (s: string) => /^[a-z0-9-]{1,250}$/.test(s);
export const idOK = (s: string) => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s);
export function errorText(e: HttpErrorResponse) {
  return e.status === 400
    ? 'Revisa los filtros y la moneda del precio.'
    : e.status === 404
      ? 'Producto no disponible.'
      : e.status === 429
        ? 'Demasiadas consultas. Inténtalo más tarde.'
        : 'El catálogo no está disponible en este momento.';
}
@Injectable()
export class StoreApi {
  private http = inject(HttpClient);
  private transfer = inject(TransferState);
  private server = isPlatformServer(inject(PLATFORM_ID));
  private base = (inject(STORE_URL, { optional: true }) ?? inject(API_BASE)) + '/public/';
  private get<T>(path: string, params: Params = {}): Observable<T> {
    const key = makeStateKey<{ value?: T; error?: number }>(
      'store:' + path + JSON.stringify(params),
    );
    if (!this.server && this.transfer.hasKey(key)) {
      const item = this.transfer.get(key, {});
      this.transfer.remove(key);
      return item.value
        ? of(item.value)
        : throwError(() => new HttpErrorResponse({ status: item.error ?? 0 }));
    }
    return this.http
      .get<T>(this.base + path, {
        params,
        credentials: 'omit',
        redirect: 'error',
        timeout: 4200,
        transferCache: false,
      })
      .pipe(
        map((r) => {
          if (
            !r ||
            typeof r !== 'object' ||
            !('success' in r) ||
            r.success !== true ||
            !('data' in r)
          )
            throw new HttpErrorResponse({ status: 502 });
          return r as T;
        }),
        tap({
          next: (value) => {
            if (this.server) this.transfer.set(key, { value });
          },
          error: (e) => {
            if (this.server) this.transfer.set(key, { error: e.status ?? 0 });
          },
        }),
      );
  }
  list(params: Params = {}, featured = false) {
    return this.get<Page<Card>>(featured ? 'products/featured' : 'products', params);
  }
  refs(type: 'brands' | 'categories', all = true) {
    const load = (page: number) =>
      this.get<Page<Reference>>('products/' + type, { limit: '50', page: String(page) });
    return load(1).pipe(
      expand((p) => (all && p.pagination.hasNextPage ? load(p.pagination.page + 1) : EMPTY)),
      reduce((items, p) => items.concat(p.data), [] as Reference[]),
    );
  }
  detail(slug: string) {
    if (!slugOK(slug)) return throwError(() => new HttpErrorResponse({ status: 404 }));
    return this.get<Success<Detail>>(
      'products/' + (['featured', 'brands', 'categories'].includes(slug) ? 'by-slug/' : '') + slug,
    ).pipe(map((r) => r.data));
  }
  fits(slug: string, params: Params) {
    return this.get<Page<Fit>>('products/' + encodeURIComponent(slug) + '/compatibilities', params);
  }
  related(slug: string) {
    return this.get<Page<Card>>('products/' + encodeURIComponent(slug) + '/related', {
      limit: '4',
    });
  }
  bikes(level: Level, params: Params) {
    return this.get<Page<BikeNode>>('motorcycles/' + level, params);
  }
  bike(level: Level, id: string) {
    return this.get<Success<BikeNode>>('motorcycles/' + level + '/' + encodeURIComponent(id)).pipe(
      map((r) => r.data),
    );
  }
}
