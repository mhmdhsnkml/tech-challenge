import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

export default fp(async function couriersRoutes(app: FastifyInstance) {
  app.get('/couriers', {
    schema: {
      summary: 'List all couriers',
      description: 'Retrieve all available couriers',
      tags: ['Couriers'],
      response: {
        200: Type.Array(Type.Object({
          id: Type.String({ format: 'uuid' }),
          name: Type.String(),
          code: Type.String(),
          slug: Type.String(),
          serviceLevel: Type.String(),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        })),
      },
    },
  }, async (request, reply) => {
    const couriers = await app.courierService.list();
    reply.send(couriers);
  });
});
