import { Component, inject, input, output, signal, OnDestroy, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { CatalogApi, Row } from './api';
import { problem } from '../../core/api/config';
export function extension(file: File) {
  const ext = /\.(jpe?g|png|webp|avif)$/i.exec(file.name)?.[1].toLowerCase();
  return ext &&
    file.size > 0 &&
    file.size <= 5242880 &&
    file.type === 'image/' + (ext === 'jpg' ? 'jpeg' : ext)
    ? ext
    : '';
}
@Component({
  selector: 'lsg-upload',
  template: ` <section
    (dragover)="$event.preventDefault()"
    (drop)="$event.preventDefault(); choose($event.dataTransfer?.files)"
  >
    <h3>Imagen secundaria</h3>
    <label
      >Selecciona o arrastra un archivo
      <input
        #picker
        type="file"
        [disabled]="busy()"
        accept="image/jpeg,image/png,image/webp,image/avif"
        (change)="choose(picker.files); picker.value = ''"
    /></label>
    <small>JPEG, PNG, WebP o AVIF estático · Hasta 5 MiB y 16 megapíxeles</small>
    @if (preview()) {
      <img [src]="preview()" alt="Vista previa local" />
      <button [disabled]="busy()" (click)="send()">Subir imagen</button>
      <button [disabled]="busy()" (click)="reset()">Descartar</button>
    }
    @if (sending()) {
      <p role="status">Subiendo y procesando…</p>
    }
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
  </section>`,
  styles: `
    section {
      border: 1px dashed currentColor;
      padding: 1rem;
      margin: 1rem 0;
    }
    input,
    small,
    img {
      display: block;
      max-width: 100%;
      margin-block: 0.75rem;
    }
    img {
      height: 10rem;
      object-fit: contain;
    }
    button,
    input::file-selector-button {
      padding: 0.75rem 1rem;
      background: var(--color-graphite);
      color: white;
      margin-right: 0.5rem;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.65;
    }
  `,
})
export class Upload implements OnDestroy {
  readonly parent = input.required<string>();
  readonly busy = input.required<boolean>();
  readonly working = output<boolean>();
  readonly saved = output<Row>();
  readonly sending = signal(false);
  readonly preview = signal('');
  readonly error = signal('');
  private file?: File;
  private api = inject(CatalogApi);
  private destroy = inject(DestroyRef);
  reset() {
    URL.revokeObjectURL(this.preview());
    this.file = undefined;
    this.preview.set('');
    this.error.set('');
  }
  ngOnDestroy() {
    this.reset();
  }
  async choose(list?: FileList | null) {
    if (this.busy() || this.sending()) return;
    this.reset();
    const file = list?.[0];
    if (!file || list?.length !== 1 || !extension(file)) {
      this.error.set('Selecciona una imagen compatible de hasta 5 MiB.');
      return;
    }
    this.file = file;
    try {
      const bitmap = await createImageBitmap(file);
      const ok = bitmap.width * bitmap.height <= 16000000;
      bitmap.close();
      if (file !== this.file) return;
      if (!ok) throw Error();
      this.preview.set(URL.createObjectURL(file));
    } catch {
      if (this.file === file) this.error.set('Imagen inválida o de más de 16 megapíxeles.');
    }
  }
  send() {
    const file = this.file;
    if (!file || !this.preview() || this.busy() || this.sending()) return;
    this.error.set('');
    this.sending.set(true);
    this.working.emit(true);
    this.api
      .upload(this.parent(), file, extension(file))
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => {
          this.sending.set(false);
          this.working.emit(false);
        }),
      )
      .subscribe({
        next: (row) => {
          this.reset();
          this.saved.emit(row);
        },
        error: (e) =>
          this.error.set(
            e instanceof HttpErrorResponse && e.status === 503
              ? 'Almacenamiento no disponible. Verifica la activación de Storage.'
              : problem(e),
          ),
      });
  }
}
