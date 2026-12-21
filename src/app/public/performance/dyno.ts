import type { Picture } from '../commerce';
export type Axis = 'power' | 'torque';
export interface Point {
  rpm: number;
  power?: number;
  torque?: number;
}
export interface Run {
  name: string;
  configuration: string;
  powerUnit: 'kW' | 'hp' | 'CV';
  torqueUnit: 'Nm' | 'lb-ft';
  location: 'rueda' | 'cigüeñal';
  conditions: string;
  date: string;
  correction?: string;
  protocol: string;
  points: Point[];
}
export interface TechnicalCase {
  make: string;
  model: string;
  year: number;
  variant?: string;
  initial: string;
  modifications: string;
  work: string[];
  fuel?: string;
  notes?: string;
  date: string;
  photos: Picture[];
  videos: string[];
  products: string[];
  status: 'draft' | 'published' | 'archived';
  runs: Run[];
  graph?: Picture;
}
export function samples(r: Run, axis: Axis) {
  return r.points
    .flatMap((p) => {
      const value = p[axis];
      return Number.isFinite(p.rpm) &&
        p.rpm > 0 &&
        typeof value === 'number' &&
        Number.isFinite(value)
        ? [{ rpm: p.rpm, value }]
        : [];
    })
    .sort((a, b) => a.rpm - b.rpm);
}
export function peak(r: Run, axis: Axis) {
  return samples(r, axis).reduce<number | undefined>(
    (best, p) => (best === undefined || p.value > best ? p.value : best),
    undefined,
  );
}
export function unit(r: Run, axis: Axis) {
  return axis === 'power' ? r.powerUnit : r.torqueUnit;
}
export function comparable(a: Run, b: Run, axis: Axis) {
  return (
    !!unit(a, axis) &&
    unit(a, axis) === unit(b, axis) &&
    (['location', 'conditions', 'correction', 'protocol'] as const).every(
      (k) => !!a[k]?.trim() && a[k] === b[k],
    )
  );
}
export function difference(a: Run, b: Run, axis: Axis) {
  const x = peak(a, axis),
    y = peak(b, axis);
  return comparable(a, b, axis) && x !== undefined && y !== undefined
    ? Number((y - x).toFixed(3))
    : undefined;
}
