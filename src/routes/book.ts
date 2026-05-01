import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

const BookRequestSchema = Type.Object({
  orders: Type.Array(Type.String({ description: 'Order slugs to book', examples: [['ord-created-001', 'ord-created-002']] })),
});

const BookResponseSchema = Type.Object({
  response: Type.Array(Type.Object({
    orders: Type.Array(Type.String()),
    manifestNo: Type.String({ description: 'Manifest number' }),
    success: Type.Boolean(),
  })),
  count: Type.Integer({ description: 'Number of manifest responses' }),
});

export default fp(async function bookRoutes(app: FastifyInstance) {
  app.post('/book', {
    schema: {
      summary: 'Book orders with carriers',
      description: 'Book multiple orders for pickup (batch manifest creation)',
      tags: ['Book'],
      body: BookRequestSchema,
      response: {
        200: BookResponseSchema,
        400: Type.Object({ error: Type.String() }),
      },
    },
  }, async (request, reply) => {
    const { orders } = request.body as { orders: string[] };
    const results = await app.orderService.bookOrders(orders);
    reply.send({ response: results, count: results.length });
  });
});
