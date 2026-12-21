import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { resolve } from 'node:path';

const app = express();
const engine = new AngularNodeAppEngine();
app.disable('x-powered-by');
// Validate before express.static as well as Angular SSR.
app.use((req, res, next) => {
  if (!/^(localhost|127\.0\.0\.1)(:\d{1,5})?$/i.test(req.headers.host ?? '')) {
    res.sendStatus(400);
    return;
  }
  res.set({
    'X-Robots-Tag': 'noindex',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
  next();
});
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /\n');
});
app.use('/api/v1/public/demo-images', (_req, res) => {
  res.sendStatus(404);
});
// Keep browser reads on the same origin. Never forward cookies, bearer headers or redirects.
app.get(
  /^\/api\/v1\/public\/(?:products|motorcycles|media|demo-images)(?:\/[a-zA-Z0-9_-]+)*(?:\.webp)?$/,
  async (req, res) => {
    const base = process.env['LSG_PUBLIC_API'] || 'http://127.0.0.1:3000/api/v1';
    try {
      const reply = await fetch(base + req.originalUrl.slice('/api/v1'.length), {
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(5000),
      });
      const mime = reply.headers.get('content-type')?.split(';')[0];
      if (mime !== 'application/json' && mime !== 'image/webp') throw Error();
      const body = Buffer.from(await reply.arrayBuffer());
      if (
        mime === 'application/json' &&
        /"(sku|slug)"\s*:\s*"lsg-demo-/i.test(body.toString('utf8'))
      ) {
        res.status(404).json({ success: false });
        return;
      }
      res
        .status(reply.status)
        .set({
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Type': mime,
        })
        .send(body);
    } catch {
      res.status(503).json({ success: false });
    }
  },
);
app.use('/admin', (_req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
  next();
});
app.use(
  express.static(resolve(import.meta.dirname, '../browser'), { index: false, redirect: false }),
);
app.use((req, res, next) => {
  engine
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

function failStartup(message: string): never {
  process.exitCode = 1;
  throw new Error(message);
}

if (isMainModule(import.meta.url)) {
  const host = process.env['HOST'] ?? '127.0.0.1';
  const port = process.env['PORT'] ?? '4000';
  if (host !== '127.0.0.1' && host !== 'localhost') failStartup('HOST debe ser local');
  if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535)
    failStartup('PORT debe estar entre 1 y 65535');
  app.listen(Number(port), '127.0.0.1', (error) => {
    if (error) failStartup(error.message);
    console.log('http://' + host + ':' + port);
  });
}
export const reqHandler = createNodeRequestHandler(app);
