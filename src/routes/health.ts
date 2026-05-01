import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

export default fp(async function healthRoutes(app: FastifyInstance) {
  app.get('/health', {
    schema: {
      summary: 'Health check',
      description: 'Check if the service is healthy',
      tags: ['Health'],
      response: {
        200: Type.Object({
          status: Type.String({ examples: ['ok'] }),
        }),
      },
    },
  }, async (request, reply) => {
    reply.send({ status: 'ok' });
  });
});
