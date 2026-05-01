import type { Carrier, QuoteRequest, Order, NormalizedEvent } from './carrier.js';

export const mockExpress: Carrier = {
  code: 'mock-express',
  serviceLevel: 'priority',

  async quote(req: QuoteRequest) {
    const totalWeight = req.parcels.reduce((sum, p) => sum + p.weight, 0);
    const basePrice = 2000;
    const weightPrice = Math.floor(totalWeight / 1000) * 100;
    const priceCents = basePrice + weightPrice;

    return {
      priceCents,
      estimatedDeliveryDays: 1,
    };
  },

  async book(order: Order) {
    const trackingNo = `MOCK-EXP-${order.id}-${Date.now()}`;
    const labelUrl = `https://labels.example.com/${trackingNo}.pdf`;

    return { trackingNo, labelUrl };
  },

  async cancel(_order: Order) {
  },

  normalizeEvent(raw: unknown): NormalizedEvent {
    const event = raw as { eventType: string; occurredAt: string; place?: string };

    const statusMap: Record<string, string> = {
      COLLECTED: 'picked_up',
      TRANSIT: 'in_transit',
      DELIVERING: 'out_for_delivery',
      DELIVERED: 'delivered',
      ISSUE: 'exception',
    };

    const carrierStatus = event.eventType || 'unknown';
    const shippitStatus = statusMap[carrierStatus] || 'unknown';

    const result: NormalizedEvent = {
      carrierStatus,
      shippitStatus,
      date: new Date(event.occurredAt),
    };

    if (event.place !== undefined) {
      result.location = event.place;
    }

    return result;
  },
};
