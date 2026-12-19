import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Permission, Session, safeReturn } from './session';
export const authGuard: CanActivateFn = (_, state) => {
  const s = inject(Session),
    router = inject(Router);
  return s.restore().pipe(
    map(
      (ok) =>
        ok ||
        router.createUrlTree(['/admin/login'], {
          queryParams: { returnTo: safeReturn(state.url.split('?')[0]) },
        }),
    ),
  );
};
export const guestGuard: CanActivateFn = () => {
  const s = inject(Session),
    router = inject(Router);
  return s.restore().pipe(map((ok) => !ok || router.parseUrl('/admin')));
};
export function permitted(permission: Permission): CanActivateFn {
  return () => inject(Session).has(permission) || inject(Router).parseUrl('/admin/403');
}
