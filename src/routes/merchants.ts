import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

const CreateMerchantSchema = Type.Object({
  name: Type.String({ description: 'Merchant name', examples: ['Acme Retail'] }),
  apiKey: Type.String({ description: 'API key for authentication', examples: ['acme-api-key-123'] }),
  webhookUrl: Type.Union([Type.String(), Type.Null()], { description: 'Webhook URL for notifications', examples: ['https://acme.example.com/webhook'] }),
  contactEmail: Type.String({ description: 'Contact email address', examples: ['shipping@acme.example.com'] }),
});

export default fp(async function merchantsRoutes(app: FastifyInstance) {
  app.post('/merchants', {
    schema: {
      summary: 'Create a merchant',
      description: 'Create a new merchant account',
      tags: ['Merchants'],
      body: CreateMerchantSchema,
      response: {
        201: Type.Object({
          id: Type.String({ format: 'uuid' }),
          name: Type.String(),
          apiKey: Type.String(),
          webhookUrl: Type.Union([Type.String(), Type.Null()]),
          contactEmail: Type.String(),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        }),
      },
    },
  }, async (request, reply) => {
    const body = request.body as any;
    const merchant = await app.merchantService.create(body);
    reply.status(201).send(merchant);
  });

  app.get('/merchants', {
    schema: {
      summary: 'List all merchants',
      description: 'Retrieve all merchants',
      tags: ['Merchants'],
      response: {
        200: Type.Array(Type.Object({
          id: Type.String({ format: 'uuid' }),
          name: Type.String(),
          apiKey: Type.String(),
          webhookUrl: Type.Union([Type.String(), Type.Null()]),
          contactEmail: Type.String(),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        })),
      },
    },
  }, async (request, reply) => {
    const merchants = await app.merchantService.list();
    reply.send(merchants);
  });
});
