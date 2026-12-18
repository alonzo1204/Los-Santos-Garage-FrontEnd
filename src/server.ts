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

if (isMainModule(import.meta.url)) {
  const port = Number(process.env['PORT'] ?? 4000);
  app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
}
export const reqHandler = createNodeRequestHandler(app);
