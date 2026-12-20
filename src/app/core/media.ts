import { isDevMode } from '@angular/core';
export function safeImage(value?: string): boolean {
  if (
    !value ||
    value.length > 2048 ||
    !/^https:\/\/[^/\\\s?#@]+(?:\/[^\s\\?#]*)?(?:\?alt=media)?$/i.test(value) ||
    !URL.canParse(value) ||
    value.includes('\0')
  )
    return false;
  const { hostname, port, pathname } = new URL(value);
  return (
    !port &&
    /^[a-z0-9.-]+\.[a-z]{2,}$/.test(hostname) &&
    !/\.(localhost|internal|local|lan|home|arpa|nip\.io|sslip\.io)$/.test(hostname) &&
    !pathname.includes('lsg-managed')
  );
}
export function mediaUrl(value?: string, base = '/api/v1', dev = isDevMode()) {
  if (value && safeImage(value)) return value;
  if (typeof value !== 'string') return '';
  if (
    /^\/api\/v1\/public\/media\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp$/.test(value) ||
    (dev && /^\/api\/v1\/public\/demo-images\/lsg-demo-[a-z0-9-]+\.webp$/.test(value))
  )
    return base + value.slice(7);
  return '';
}
