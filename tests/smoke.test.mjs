import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { get } from 'node:http';
import { test, before, after } from 'node:test';
import { startServer } from './server.mjs';

let server;
test('El arranque falla explícitamente con HOST o PORT inválidos', () => {
  for (const [key, value] of [
    ['HOST', 'invalid.invalid'],
    ['PORT', '0'],
    ['PORT', '65536'],
    ['PORT', '1e3'],
  ]) {
    const result = spawnSync(process.execPath, ['dist/lsg/server/server.mjs'], {
      encoding: 'utf8',
      timeout: 5000,
      killSignal: 'SIGKILL',
      env: { ...process.env, HOST: '127.0.0.1', PORT: '4000', [key]: value },
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, new RegExp('Error: ' + key + ' debe'));
  }
});
before(async () => {
  server = await startServer();
});
after(async () => {
  await server?.close();
});

function request(path, host) {
  return new Promise((resolve, reject) => {
    const req = get(
      server.url + path,
      { headers: host ? { host } : {}, timeout: 10000 },
      async (res) => {
        try {
          let html = '';
          res.setEncoding('utf8');
          for await (const chunk of res) html += chunk;
          resolve({ status: res.statusCode, headers: res.headers, html });
        } catch (error) {
          reject(error);
        }
      },
    );
    req.on('timeout', () => req.destroy(new Error('Tiempo HTTP agotado')));
    req.on('error', reject);
  });
}

test('Inicio SSR', async () => {
  const { status, html } = await request('/');
  assert.equal(status, 200);
  assert.match(html, /<h1[^>]*>Los Santos <span[^>]*>Garage<\/span><\/h1>/);
});
test('Admin CSR sin contenido ni caché', async () => {
  const { status, headers, html } = await request('/admin');
  assert.equal(status, 200);
  assert.match(html, /<app-root[^>]*>\s*<\/app-root>/);
  assert.equal(headers['cache-control'], 'no-store');
  assert.equal(headers['x-robots-tag'], 'noindex');
});
test('404 público', async () => assert.equal((await request('/missing')).status, 404));
test('Host ajeno rechazado antes de servir HTML o archivos', async () => {
  for (const path of ['/', '/index.csr.html'])
    assert.equal((await request(path, 'untrusted.invalid')).status, 400);
});

test('Rutas privadas profundas comparten el shell CSR protegido', async () => {
  for (const path of ['/admin/login', '/admin/productos', '/admin/motos/variantes']) {
    const { status, headers, html } = await request(path);
    assert.equal(status, 200);
    assert.equal(headers['cache-control'], 'no-store');
    assert.equal(headers['x-robots-tag'], 'noindex');
    assert.match(html, /<app-root[^>]*>\s*<\/app-root>/);
    assert.doesNotMatch(html, /accessToken|refreshToken|X-LSG-Client/);
  }
});

test('El servidor Angular conserva destino y proxy de desarrollo', () => {
  const workspace = JSON.parse(readFileSync('angular.json', 'utf8'));
  const options = workspace.projects.lsg.architect.serve.options;
  assert.equal(options.buildTarget, 'lsg:build:development');
  assert.equal(options.proxyConfig, 'proxy.conf.json');
  const proxy = JSON.parse(readFileSync(options.proxyConfig, 'utf8'));
  assert.equal(proxy['/api/v1/**'].target, 'http://127.0.0.1:3000');
});
