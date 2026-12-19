import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  finalize,
  map,
  of,
  shareReplay,
  switchMap,
  takeUntil,
  throwError,
} from 'rxjs';
import { API_BASE, Result } from '../api/config';

export type Permission =
  | 'dashboard.read'
  | 'motorcycles.read'
  | 'motorcycles.manage'
  | `products.${'read' | 'create' | 'update' | 'delete'}`
  | `categories.${'read' | 'manage'}`
  | `listings.${'read' | 'create' | 'update' | 'publish' | 'archive'}`;
export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: { id: string; code: string; name: string };
  permissions: string[];
}
interface Access {
  user: Profile;
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}
const cookie = {
  withCredentials: true,
  headers: { 'X-LSG-Client': 'admin' },
  timeout: 15000,
  redirect: 'error' as const,
};
export function safeReturn(url: string | null) {
  return url && /^\/admin(?:\/[a-z0-9_-]+)*$/i.test(url) && url !== '/admin/login' ? url : '/admin';
}
@Injectable()
export class Session {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly auth = inject(API_BASE) + '/auth/';
  private readonly current = signal<Profile | null>(null);
  readonly user = this.current.asReadonly();
  readonly notice = signal('');
  readonly closing = signal(false);
  private readonly end = new Subject<void>();
  readonly ended = this.end.asObservable();
  private attempted = false;
  private access = '';
  private expires = 0;
  private pending?: Observable<string>;
  has(...permissions: Permission[]) {
    const user = this.user();
    return !!user && permissions.every((p) => user.permissions.includes(p));
  }
  private accept({ data }: Result<Access>) {
    if (
      !data?.accessToken ||
      data.tokenType !== 'Bearer' ||
      !(data.expiresIn > 0) ||
      !data.user?.id ||
      !Array.isArray(data.user.permissions) ||
      !data.user.role?.name
    )
      throw Error('Respuesta de sesión inválida');
    if (this.user() && this.user()?.id !== data.user.id) throw Error('La identidad cambió');
    this.access = data.accessToken;
    this.expires = Date.now() + data.expiresIn * 1000;
    this.current.set(data.user);
    this.attempted = true;
    this.notice.set('');
    return this.access;
  }
  login(body: { email: string; password: string }) {
    return this.http.post<Result<Access>>(this.auth + 'login', body, cookie).pipe(
      takeUntil(this.end),
      map((r) => this.accept(r)),
    );
  }
  restore() {
    if (this.user())
      return this.authorize().pipe(
        map(() => true),
        catchError(() => of(false)),
      );
    if (this.attempted && !this.pending) return of(false);
    return this.refresh().pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }
  authorize() {
    return this.access && this.expires > Date.now() ? of(this.access) : this.refresh();
  }
  refresh(previous?: string): Observable<string> {
    if (previous && this.access && previous !== this.access) return of(this.access);
    if (!this.pending) {
      this.attempted = true;
      this.pending = this.http.post<Result<Access>>(this.auth + 'refresh', {}, cookie).pipe(
        takeUntil(this.end),
        map((r) => this.accept(r)),
        catchError((e: unknown) => {
          if (this.user()) this.expire();
          else if (!(e instanceof HttpErrorResponse && e.status === 401))
            this.notice.set('No se pudo recuperar la sesión. Comprueba la conexión con la API.');
          return throwError(() => e);
        }),
        finalize(() => (this.pending = undefined)),
        shareReplay({ bufferSize: 1, refCount: true }),
      );
    }
    return this.pending;
  }
  private clear() {
    this.current.set(null);
    this.access = '';
    this.expires = 0;
    this.attempted = true;
    this.end.next();
  }
  expire() {
    this.clear();
    this.notice.set('La sesión terminó. Vuelve a ingresar.');
    void this.router.navigateByUrl('/admin/login', { replaceUrl: true });
  }
  logout() {
    if (this.closing()) return;
    this.closing.set(true);
    this.clear();
    this.http
      .post(this.auth + 'logout', {}, cookie)
      .pipe(
        finalize(() => {
          this.closing.set(false);
          void this.router.navigateByUrl('/admin/login', { replaceUrl: true });
        }),
      )
      .subscribe({
        error: () =>
          this.notice.set('Sesión local cerrada. No se confirmó la revocación en el servidor.'),
      });
  }
}
export const privateApi: HttpInterceptorFn = (request, next) => {
  const base = inject(API_BASE);
  if (!request.url.startsWith(base + '/admin/') && request.url !== base + '/auth/me')
    return next(request);
  const session = inject(Session);
  const send = (token: string) =>
    next(
      request.clone({
        setHeaders: { Authorization: 'Bearer ' + token },
        redirect: 'error',
        timeout: 20000,
      }),
    );
  return session.authorize().pipe(
    switchMap((token) =>
      send(token).pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status !== 401) return throwError(() => err);
          return session.refresh(token).pipe(
            switchMap((fresh) =>
              request.method !== 'GET'
                ? throwError(() => err)
                : send(fresh).pipe(
                    catchError((retry: HttpErrorResponse) => {
                      if (retry.status === 401) session.expire();
                      return throwError(() => retry);
                    }),
                  ),
            ),
          );
        }),
      ),
    ),
    takeUntil(session.ended),
  );
};
