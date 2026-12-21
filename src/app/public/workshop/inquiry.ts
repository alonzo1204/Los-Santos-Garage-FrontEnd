import { Component, input, signal, computed, inject } from '@angular/core';
import { whatsapp, Quote } from '../quote';
export function inquiryText(subject: string, bike: string, values: Record<string, string>) {
  return [
    'Hola, Los Santos Garage. Consulta sobre ' + subject,
    bike ? 'Motocicleta · ' + bike : '',
    ...Object.entries(values)
      .filter(([, v]) => v.trim())
      .map(([k, v]) => k + ' · ' + v.trim()),
    'Quedo a la espera de su confirmación.',
  ]
    .filter(Boolean)
    .join('\n');
}
@Component({
  selector: 'lsg-inquiry',
  template: ` <section id="consulta">
    <p class="kicker">Consulta de taller</p>
    <h2>{{ subject() }}</h2>
    <button class="plain" (click)="q.picker.set(true)">
      {{ q.name() || 'Seleccionar moto' }} ↗
    </button>
    <p>Indica lo que conozcas. La fecha es una preferencia y requiere confirmación del taller.</p>
    <details>
      <summary>Datos opcionales de la consulta</summary>
      <div>
        @for (label of fields(); track label) {
          <label
            >{{ label
            }}<input
              #field
              [type]="label === 'Fecha preferida' ? 'date' : 'text'"
              maxlength="90"
              (input)="set(label, field.value)"
              [value]="values()[label] || ''"
          /></label>
        }
      </div>
    </details>
    <label
      >Observaciones<textarea
        #note
        rows="3"
        maxlength="500"
        (input)="set('Observaciones', note.value)"
      ></textarea>
    </label>
    @if (link() && link().length <= 1800) {
      <a class="action" target="_blank" rel="noopener noreferrer" [href]="link()"
        >Revisar en WhatsApp ↗</a
      >
    } @else {
      <p>
        {{
          link()
            ? 'El mensaje es largo. Copia tu consulta para enviarla por WhatsApp.'
            : 'WhatsApp aún no está configurado. Puedes copiar tu consulta.'
        }}
      </p>
      <label>Mensaje preparado<textarea rows="5" readonly [value]="text()"></textarea></label>
    }
  </section>`,
  styles: `
    section {
      background: var(--canvas);
      color: var(--ink);
      padding: clamp(1rem, 3vw, 3rem);
      border-top: 4px solid var(--primary);
      margin-top: 2rem;
      scroll-margin-top: 1rem;
    }
    div {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      gap: 1rem;
    }
    summary {
      cursor: pointer;
      min-height: 44px;
      font-weight: 600;
    }
    label,
    p,
    h2 {
      margin-block: 0.8rem;
    }
    textarea {
      resize: vertical;
    }
  `,
})
export class Inquiry {
  readonly subject = input.required<string>();
  readonly electronic = input(false);
  readonly q = inject(Quote);
  readonly fields = computed(() => [
    'Nombre',
    ...(this.q.name() ? [] : ['Marca', 'Modelo', 'Generación', 'Variante', 'Año']),
    'Kilometraje',
    ...(this.electronic()
      ? ['Configuración original o modificada', 'Escape', 'Admisión', 'Objetivo']
      : ['Síntomas', 'Modificaciones']),
    'Fecha preferida',
  ]);
  readonly values = signal<Record<string, string>>({});
  set(k: string, v: string) {
    this.values.update((old) => ({ ...old, [k]: v }));
  }
  readonly text = computed(() =>
    inquiryText(
      this.subject(),
      this.q.name(),
      Object.fromEntries(
        Object.entries(this.values()).filter(
          ([key]) => key === 'Observaciones' || this.fields().includes(key),
        ),
      ),
    ),
  );
  readonly link = computed(() => whatsapp(this.q.phone, this.text()));
}
