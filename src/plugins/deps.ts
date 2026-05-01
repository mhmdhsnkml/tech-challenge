import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';
import { createOrderRepository, createMerchantRepository, createCourierRepository, createTrackingEventRepository } from '../repositories/index.js';
import { createOrderService, createMerchantService, createCourierService, createTrackingService, createQuoteService } from '../services/index.js';
import { getCarrier } from '../carriers/index.js';

export default fp(async function depsPlugin(app: FastifyInstance) {
  const carrierRegistry = new Map([
    ['mock-standard', getCarrier('mock-standard')],
    ['mock-express', getCarrier('mock-express')],
    ['mock-on-demand', getCarrier('mock-on-demand')],
    ['mock-priority', getCarrier('mock-priority')],
  ]);

  const orderRepository = createOrderRepository();
  const merchantRepository = createMerchantRepository();
  const courierRepository = createCourierRepository();
  const trackingEventRepository = createTrackingEventRepository();

  const orderService = createOrderService(orderRepository, courierRepository, carrierRegistry);
  const merchantService = createMerchantService(merchantRepository);
  const courierService = createCourierService(courierRepository);
  const trackingService = createTrackingService(trackingEventRepository, carrierRegistry);
  const quoteService = createQuoteService(carrierRegistry);

  app.decorate('orderService', orderService);
  app.decorate('merchantService', merchantService);
  app.decorate('courierService', courierService);
  app.decorate('trackingService', trackingService);
  app.decorate('quoteService', quoteService);
});
