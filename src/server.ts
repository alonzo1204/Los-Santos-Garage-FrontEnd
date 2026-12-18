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
  next();
});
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
