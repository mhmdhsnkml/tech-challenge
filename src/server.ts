import Fastify from 'fastify';
import { gracefulShutdown } from './utils/graceful-shutdown.js';
import app from './app.js';
import { db } from './db/client.js';

const PORT = Number(process.env.PORT) || 38080;

const server = Fastify({
  logger: true,
});

await server.register(app);

gracefulShutdown(async ({ signal, err }) => {
  if (err) {
    server.log.error(err);
  }
  server.log.info(`Shutting down due to ${signal}...`);
  await server.close();
}, { delay: 500 });

server.addHook('onClose', async () => {
  // Cleanup hook preserved for future extensions
});

await server.listen({ port: PORT, host: '0.0.0.0' });

console.log(`Server listening on http://localhost:${PORT}`);
