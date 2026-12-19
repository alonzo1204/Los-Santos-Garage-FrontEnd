import { InjectionToken, inject, DOCUMENT } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

export const API_BASE = new InjectionToken<string>('LSG API', {
  factory: () => {
    const prefix =
      inject(DOCUMENT).querySelector('meta[name="lsg-api"]')?.getAttribute('content') ?? '/api/v1';
    if (!/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(prefix))
      throw Error('Prefijo API inválido');
    return prefix;
  },
});
export interface Result<T> {
  success: true;
  data: T;
}
export interface Page<T> extends Result<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
const messages: Record<number, string> = {
  0: 'No se pudo conectar con la API.',
  400: 'Revisa los datos ingresados.',
  401: 'La sesión no es válida.',
  403: 'No tienes permiso para realizar esta operación.',
  404: 'El recurso ya no está disponible.',
  409: 'Hay un conflicto con el estado actual.',
  413: 'La solicitud es demasiado grande.',
  422: 'Hay datos inválidos.',
  429: 'Demasiados intentos. Espera antes de volver a intentar.',
  500: 'Error interno del servidor.',
};
export function problem(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'Respuesta inesperada. Comprueba el servicio.';
  const body: unknown = error.error;
  const fallback = messages[error.status] ?? 'El servicio no está disponible.';
  if (!body || typeof body !== 'object' || error.status >= 500) return fallback;
  if ('errors' in body && Array.isArray(body.errors)) {
    const fields = body.errors.filter(
      (item: unknown): item is { field: string; message: string } =>
        !!item &&
        typeof item === 'object' &&
        'field' in item &&
        typeof item.field === 'string' &&
        'message' in item &&
        typeof item.message === 'string',
    );
    if (fields.length) return fields.map((f) => f.field + ' · ' + f.message).join(' / ');
  }
  if ('code' in body && body.code === 'CSRF_REJECTED')
    return 'Origen rechazado. Revisa la configuración de acceso.';
  return [400, 409, 422].includes(error.status) &&
    'message' in body &&
    typeof body.message === 'string'
    ? body.message
    : fallback;
}
