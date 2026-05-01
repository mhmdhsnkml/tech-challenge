import fp from 'fastify-plugin';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import type { ServiceLevel } from '../domain/types.js';
import { LocationSchema, ParcelSchema } from './schemas.js';

const ProductSchema = Type.Object({
  title: Type.String({ description: 'Product title', examples: ['Widget'] }),
  sku: Type.String({ description: 'Product SKU', examples: ['WID-001'] }),
  quantity: Type.Integer({ description: 'Quantity', examples: [1] }),
  price: Type.Integer({ description: 'Price in cents', examples: [2999] }),
});

const CreateOrderSchema = Type.Object({
  merchantId: Type.String({ format: 'uuid', description: 'Merchant ID', examples: ['123e4567-e89b-12d3-a456-426614174000'] }),
  courierId: Type.String({ format: 'uuid', description: 'Courier ID', examples: ['123e4567-e89b-12d3-a456-426614174000'] }),
  serviceLevel: Type.String({ description: 'Service level', examples: ['standard', 'express', 'click_and_collect', 'on_demand', 'priority'] }),
  pickupLocation: LocationSchema,
  deliveryLocation: LocationSchema,
  parcels: Type.Array(ParcelSchema),
  products: Type.Array(ProductSchema),
});

const TransitionSchema = Type.Object({
  event: Type.String({ description: 'Transition event', examples: ['label', 'book', 'pick_up', 'deliver', 'cancel'] }),
});

export default fp(async function ordersRoutes(app: FastifyInstance) {
  app.post('/orders', {
    schema: {
      summary: 'Create an order',
      description: 'Create a new order with pickup and delivery locations, parcels, and products',
      tags: ['Orders'],
      body: CreateOrderSchema,
      response: {
        201: Type.Object({
          id: Type.String({ format: 'uuid' }),
          slug: Type.String(),
          status: Type.String(),
          serviceLevel: Type.String(),
          trackingNo: Type.Union([Type.String(), Type.Null()]),
          labelUrl: Type.Union([Type.String(), Type.Null()]),
          pickupLocation: Type.Union([LocationSchema, Type.Null()]),
          deliveryLocation: Type.Union([LocationSchema, Type.Null()]),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        }),
      },
    },
  }, async (request, reply) => {
    const body = request.body as {
      merchantId: string;
      courierId: string;
      serviceLevel: ServiceLevel;
      pickupLocation: any;
      deliveryLocation: any;
      parcels: any[];
      products: any[];
    };
    const order = await app.orderService.create({
      slug: `ord-${crypto.randomUUID()}`,
      merchantId: body.merchantId,
      courierId: body.courierId,
      serviceLevel: body.serviceLevel,
      pickupLocation: body.pickupLocation,
      deliveryLocation: body.deliveryLocation,
      parcels: body.parcels,
      products: body.products,
    });
    reply.status(201).send(order);
  });

  app.get('/orders/:slug', {
    schema: {
      summary: 'Get an order by slug',
      description: 'Retrieve a single order by its slug',
      tags: ['Orders'],
      params: Type.Object({
        slug: Type.String({ description: 'Order slug', examples: ['ord-created-001'] }),
      }),
      response: {
        200: Type.Object({
          id: Type.String({ format: 'uuid' }),
          slug: Type.String(),
          status: Type.String(),
          serviceLevel: Type.String(),
          trackingNo: Type.Union([Type.String(), Type.Null()]),
          labelUrl: Type.Union([Type.String(), Type.Null()]),
          pickupLocation: Type.Union([LocationSchema, Type.Null()]),
          deliveryLocation: Type.Union([LocationSchema, Type.Null()]),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        }),
        404: Type.Object({ error: Type.String() }),
      },
    },
  }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const order = await app.orderService.getBySlug(slug);
    reply.send(order);
  });

  app.get('/orders', {
    schema: {
      summary: 'List all orders',
      description: 'Retrieve all orders',
      tags: ['Orders'],
      response: {
        200: Type.Array(Type.Object({
          id: Type.String({ format: 'uuid' }),
          slug: Type.String(),
          status: Type.String(),
          serviceLevel: Type.String(),
          trackingNo: Type.Union([Type.String(), Type.Null()]),
          labelUrl: Type.Union([Type.String(), Type.Null()]),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        })),
      },
    },
  }, async (request, reply) => {
    const orders = await app.orderService.list();
    reply.send(orders);
  });

  app.post('/orders/:slug/transitions', {
    schema: {
      summary: 'Transition an order',
      description: 'Transition an order to a new state (label, book, pick_up, deliver, cancel)',
      tags: ['Orders'],
      params: Type.Object({
        slug: Type.String({ description: 'Order slug', examples: ['ord-created-001'] }),
      }),
      body: TransitionSchema,
      response: {
        200: Type.Object({
          id: Type.String({ format: 'uuid' }),
          slug: Type.String(),
          status: Type.String(),
          serviceLevel: Type.String(),
          trackingNo: Type.Union([Type.String(), Type.Null()]),
          labelUrl: Type.Union([Type.String(), Type.Null()]),
          pickupLocation: Type.Union([LocationSchema, Type.Null()]),
          deliveryLocation: Type.Union([LocationSchema, Type.Null()]),
          createdAt: Type.String(),
          updatedAt: Type.String(),
        }),
        404: Type.Object({ error: Type.String() }),
        400: Type.Object({ error: Type.String() }),
      },
    },
  }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const { event } = request.body as { event: string };
    const order = await app.orderService.transition(slug, event);
    reply.send(order);
  });

  app.get('/orders/:slug/label', {
    schema: {
      summary: 'Get label for order',
      description: 'Request label for an order (idempotent - returns current label if already generated)',
      tags: ['Orders'],
      params: Type.Object({
        slug: Type.String({ description: 'Order slug', examples: ['ord-created-001'] }),
      }),
      response: {
        200: Type.Object({
          trackingNo: Type.String({ description: 'Carrier tracking number' }),
          labelUrl: Type.String({ description: 'Label PDF URL' }),
          status: Type.String({ description: 'Order status' }),
        }),
        404: Type.Object({ error: Type.String() }),
        422: Type.Object({ error: Type.String() }),
      },
    },
  }, async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const order = await app.orderService.getBySlug(slug);
    if (!order) {
      reply.status(404).send({ error: 'Order not found' });
      return;
    }
    
    if (order.status === 'despatch_in_progress' || order.status === 'ready_for_pickup' || order.status === 'in_transit' || order.status === 'completed') {
      reply.send({
        trackingNo: order.trackingNo || '',
        labelUrl: order.labelUrl || '',
        status: order.status,
      });
      return;
    }

    const updated = await app.orderService.transition(slug, 'label');
    if (!updated) {
      reply.status(404).send({ error: 'Order not found' });
      return;
    }
    reply.send({
      trackingNo: updated.trackingNo || '',
      labelUrl: updated.labelUrl || '',
      status: updated.status,
    });
  });
});
