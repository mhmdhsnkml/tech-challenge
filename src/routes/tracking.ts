import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

const TrackingEventSchema = Type.Object({
  carrierCode: Type.String({ description: 'Carrier code', examples: ['mock-standard', 'mock-express'] }),
  trackingNo: Type.String({ description: 'Tracking number', examples: ['MOCK-STD-001'] }),
  rawEvent: Type.Unknown({ description: 'Raw carrier event data' }),
});

export default fp(async function trackingRoutes(app: FastifyInstance) {
  app.post('/tracking-events', {
    schema: {
      summary: 'Ingest a tracking event',
      description: 'Receive and normalize a tracking event from a carrier',
      tags: ['Tracking'],
      body: TrackingEventSchema,
      response: {
        201: Type.Object({
          id: Type.String({ format: 'uuid' }),
          parcelId: Type.String({ format: 'uuid' }),
          carrierStatus: Type.String(),
          shippitStatus: Type.String(),
          date: Type.String(),
          location: Type.Union([Type.String(), Type.Null()]),
          rawData: Type.Any(),
          createdAt: Type.String(),
        }),
      },
    },
  }, async (request, reply) => {
    const body = request.body as {
      carrierCode: string;
      trackingNo: string;
      rawEvent: unknown;
    };
    const event = await app.trackingService.ingest({
      carrierCode: body.carrierCode,
      trackingNo: body.trackingNo,
      rawEvent: body.rawEvent,
    });
    reply.status(201).send(event);
  });
});
