import 'fastify';
import type { OrderService } from '../services/order.service.js';
import type { MerchantService } from '../services/merchant.service.js';
import type { CourierService } from '../services/courier.service.js';
import type { TrackingService } from '../services/tracking.service.js';
import type { QuoteService } from '../services/quote.service.js';

declare module 'fastify' {
  interface FastifyInstance {
    orderService: OrderService;
    merchantService: MerchantService;
    courierService: CourierService;
    trackingService: TrackingService;
    quoteService: QuoteService;
  }
}
