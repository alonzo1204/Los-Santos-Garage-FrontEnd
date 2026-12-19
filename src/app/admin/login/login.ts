import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { Session, safeReturn } from '../../core/auth/session';
import { problem } from '../../core/api/config';
import { ButtonComponent } from '../../shared/ui/button';
@Component({
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
  host: { 'data-theme': 'admin' },
})
export class LoginPage {
  readonly session = inject(Session);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroy = inject(DestroyRef);
  readonly show = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email, Validators.required, Validators.maxLength(254)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        (c) => (new TextEncoder().encode(c.value).length > 72 ? { length: true } : null),
      ],
    }),
  });
  submit() {
    if (this.busy()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Ingresa un correo válido y una contraseña de hasta 72 bytes.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.session.notice.set('');
    this.session
      .login(this.form.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: () =>
          void this.router.navigateByUrl(
            safeReturn(this.route.snapshot.queryParamMap.get('returnTo')),
            { replaceUrl: true },
          ),
        error: (e: unknown) =>
          this.error.set(
            e instanceof HttpErrorResponse && e.status === 401
              ? 'Correo o contraseña incorrectos.'
              : problem(e),
          ),
      });
  }
}
