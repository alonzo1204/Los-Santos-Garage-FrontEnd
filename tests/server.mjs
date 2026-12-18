import { createServer } from 'node:http';
import { once } from 'node:events';
import { reqHandler } from '../dist/lsg/server/server.mjs';

export async function startServer() {
  const server = createServer(reqHandler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    async close() {
      const closed = once(server, 'close');
      server.close();
      server.closeAllConnections();
      await closed;
    },
  };
}
