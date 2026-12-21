import { Component, input, computed, signal } from '@angular/core';
import { Axis, Run, difference, unit, peak, samples, comparable } from './dyno';
@Component({
  selector: 'lsg-dyno-chart',
  template: ` <section>
    <h2>Corridas de dinamómetro</h2>
    <label
      >Medición
      <select
        #metric
        (change)="axis.set(metric.value === 'power' ? 'power' : 'torque'); hint.set('')"
      >
        <option value="power">Potencia</option>
        <option value="torque">Torque</option>
      </select></label
    >
    @for (r of runs(); track $index) {
      <label
        ><input type="checkbox" [checked]="!hidden().includes($index)" (change)="toggle($index)" />
        {{ r.name }}
        @if (r.configuration) {
          · {{ r.configuration }}
        }
        · {{ r.location }} · {{ unit(r, axis()) }}</label
      >
    }
    @if (active().length) {
      @if (compatible()) {
        @if (series().length) {
          <svg
            viewBox="0 0 620 320"
            role="group"
            aria-label="Curvas por RPM, valores exactos en la tabla"
          >
            @for (t of [0, 1, 2, 3, 4]; track t) {
              <path [attr.d]="'M65 ' + (260 - t * 55) + 'H580'" stroke="#535359" />
              <text x="58" text-anchor="end" [attr.y]="266 - t * 55">{{ tick(t) }}</text>
              <text [attr.x]="65 + t * 128" y="288" text-anchor="middle">{{ rpm(t) }}</text>
            }
            <text x="18" y="23">{{ unit(active()[0], axis()) }}</text>
            <text x="295" y="312">RPM</text>
            @for (line of series(); track $index) {
              <g [attr.fill]="line.color">
                <polyline
                  [attr.points]="line.path"
                  [attr.stroke]="line.color"
                  stroke-width="3"
                  fill="none"
                  [attr.stroke-dasharray]="$index % 2 ? '8 5' : null"
                />
                @for (p of line.points; track $index) {
                  <circle
                    [attr.cx]="p.x"
                    [attr.cy]="p.y"
                    r="6"
                    tabindex="0"
                    role="img"
                    [attr.aria-label]="p.text"
                    (focus)="hint.set(p.text)"
                    (mouseenter)="hint.set(p.text)"
                    (mouseleave)="hint.set('')"
                    (blur)="hint.set('')"
                  >
                    <title>{{ p.text }}</title>
                  </circle>
                }
              </g>
            }
          </svg>
          <p role="status">{{ hint() || 'Selecciona un punto para ver su lectura.' }}</p>
          <p>Las líneas unen muestras registradas. Solo los puntos son mediciones.</p>
        } @else {
          <p>Sin lecturas para esta unidad.</p>
        }
      } @else {
        <p role="alert">
          Corridas no comparables. Revisa unidades, punto de medición, protocolo, condiciones y
          corrección.
        </p>
      }
      @for (r of active(); track $index) {
        <h3><span [style.background]="color($index)"></span>{{ r.name }} · {{ r.date }}</h3>
        <p>
          {{ r.conditions }} / {{ r.protocol }} / {{ r.correction || 'Corrección sin especificar' }}
        </p>
        <p>
          Máximo {{ peak(r, axis()) ?? '—' }} {{ unit(r, axis()) }}
          @if ($index && compatible() && difference(active()[0], r, axis()) !== undefined) {
            · Diferencia de picos respecto a {{ active()[0].name }}
            {{ difference(active()[0], r, axis()) }} {{ unit(r, axis()) }}
          }
        </p>
      }
      <table>
        <caption>
          Lecturas registradas
        </caption>
        <thead>
          <tr>
            <th>Corrida</th>
            <th>RPM</th>
            <th>{{ axis() === 'power' ? 'Potencia' : 'Torque' }}</th>
          </tr>
        </thead>
        <tbody>
          @for (r of active(); track $index) {
            @for (p of samples(r, axis()); track $index) {
              <tr>
                <th scope="row">{{ r.name }}</th>
                <td>{{ p.rpm }}</td>
                <td>{{ p.value }} {{ unit(r, axis()) }}</td>
              </tr>
            }
          }
        </tbody>
      </table>
    } @else {
      <p>Selecciona una corrida.</p>
    }
  </section>`,
  styles: `
    section {
      background: #101012;
      color: white;
      padding: clamp(0.75rem, 3vw, 2rem);
      overflow-wrap: anywhere;
    }
    label {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      min-height: 44px;
    }
    select {
      padding: 0.6rem;
      color: black;
      background: white;
    }
    svg {
      width: 100%;
      max-height: 30rem;
    }
    text {
      fill: white;
      font: 15px var(--font-sans);
    }
    circle:focus,
    circle:hover {
      stroke: white;
      stroke-width: 4;
    }
    table {
      width: 100%;
      table-layout: fixed;
      text-align: left;
    }
    th,
    td {
      padding: 0.45rem;
      border-bottom: 1px solid #555;
    }
    h3,
    p {
      margin-block: 0.75rem;
    }
    span {
      display: inline-block;
      width: 1rem;
      height: 0.6rem;
      margin-right: 0.6rem;
    }
    input[type='checkbox'] {
      width: 20px;
      min-height: 20px;
      accent-color: var(--primary);
    }
  `,
})
export class DynoChart {
  readonly runs = input.required<Run[]>();
  readonly axis = signal<Axis>('power');
  readonly hidden = signal<number[]>([]);
  readonly hint = signal('');
  readonly unit = unit;
  readonly peak = peak;
  readonly samples = samples;
  readonly difference = difference;
  readonly active = computed(() => this.runs().filter((_, i) => !this.hidden().includes(i)));
  readonly compatible = computed(() =>
    this.active().every((r, i) => !i || comparable(this.active()[0], r, this.axis())),
  );
  readonly groups = computed(() => this.active().map((r) => samples(r, this.axis())));
  readonly bounds = computed(() =>
    this.groups()
      .flat()
      .reduce(
        (b, p) => ({
          min: Math.min(b.min, p.value),
          max: Math.max(b.max, p.value),
          rpm: Math.max(b.rpm, p.rpm),
        }),
        { min: 0, max: 0, rpm: 1 },
      ),
  );
  tick(i: number) {
    const b = this.bounds();
    return +(b.min + ((b.max - b.min || 1) * i) / 4).toFixed(2);
  }
  rpm(i: number) {
    return Math.round((this.bounds().rpm * i) / 4);
  }
  color(i: number) {
    return ['#ff5252', '#fff', '#6ad4ed', '#ffcb64'][i % 4];
  }
  readonly series = computed(() => {
    const b = this.bounds();
    return this.groups().flatMap((row, i) => {
      const r = this.active()[i];
      const points = row.map((p) => ({
        x: 65 + (512 * p.rpm) / b.rpm,
        y: 260 - (220 * (p.value - b.min)) / (b.max - b.min || 1),
        text: r.name + ' · ' + p.rpm + ' RPM · ' + p.value + ' ' + unit(r, this.axis()),
      }));
      return points.length
        ? [{ points, color: this.color(i), path: points.map((p) => p.x + ',' + p.y).join(' ') }]
        : [];
    });
  });
  toggle(i: number) {
    this.hint.set('');
    this.hidden.update((ids) => (ids.includes(i) ? ids.filter((n) => n !== i) : [...ids, i]));
  }
}
