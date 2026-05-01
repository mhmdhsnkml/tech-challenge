import fp from 'fastify-plugin';
import autoload from '@fastify/autoload';
import { join } from 'path';
import { fileURLToPath } from 'url';
import type { FastifyInstance } from 'fastify';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default fp(async function app(app: FastifyInstance) {
  await app.register(autoload, {
    dir: join(__dirname, 'plugins'),
  });

  await app.register(autoload, {
    dir: join(__dirname, 'routes'),
  });
});
