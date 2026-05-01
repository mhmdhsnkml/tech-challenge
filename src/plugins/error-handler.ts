import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';
import { NotFoundError, StateError } from '../domain/errors.js';

export default fp(async function errorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error);
    if (error instanceof NotFoundError) {
      reply.status(404).send({ error: error.message });
    } else if (error instanceof StateError) {
      reply.status(400).send({ error: error.message });
    } else {
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
});
