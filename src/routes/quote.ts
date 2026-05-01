import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import { LocationCoreSchema, ParcelSchema } from './schemas.js';

const QuoteRequestSchema = Type.Object({
  origin: LocationCoreSchema,
  destination: LocationCoreSchema,
  parcels: Type.Array(ParcelSchema),
  returnAllQuotes: Type.Optional(Type.Boolean({ description: 'Return all quotes instead of just the cheapest' })),
});

const QuoteResponseSchema = Type.Object({
  quotes: Type.Array(Type.Object({
    courierCode: Type.String({ description: 'Carrier code', examples: ['mock-standard'] }),
    serviceLevel: Type.String({ description: 'Service level', examples: ['standard'] }),
    priceCents: Type.Integer({ description: 'Price in cents', examples: [1000] }),
    estimatedDeliveryDays: Type.Integer({ description: 'Estimated delivery days', examples: [5] }),
  })),
});

export default fp(async function quoteRoutes(app: FastifyInstance) {
  app.post('/quote', {
    schema: {
      summary: 'Get shipping quotes',
      description: 'Returns quotes from all registered carriers, sorted by price (cheapest first)',
      tags: ['Quotes'],
      body: QuoteRequestSchema,
      response: {
        200: QuoteResponseSchema,
      },
    },
  }, async (request, reply) => {
    const body = request.body as {
      origin: { suburb: string; state: string; postcode: string; countryCode: string };
      destination: { suburb: string; state: string; postcode: string; countryCode: string };
      parcels: Array<{ weight: number; depth: number; length: number; width: number }>;
      returnAllQuotes?: boolean;
    };
    const opts: { returnAllQuotes?: boolean } = {};
    if (body.returnAllQuotes !== undefined) {
      opts.returnAllQuotes = body.returnAllQuotes;
    }
    const quotes = await app.quoteService.quote(body, opts);
    reply.send({ quotes });
  });
});
