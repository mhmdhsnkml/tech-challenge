import type { Carrier, QuoteRequest, Order, NormalizedEvent } from './carrier.js';

export const mockStandard: Carrier = {
  code: 'mock-standard',
  serviceLevel: 'standard',

  async quote(req: QuoteRequest) {
    const totalWeight = req.parcels.reduce((sum, p) => sum + p.weight, 0);
    const basePrice = 1000;
    const weightPrice = Math.floor(totalWeight / 1000) * 50;
    const priceCents = basePrice + weightPrice;

    return {
      priceCents,
      estimatedDeliveryDays: 5,
    };
  },

  async book(order: Order) {
    const trackingNo = `MOCK-STD-${order.id}-${Date.now()}`;
    const labelUrl = `https://labels.example.com/${trackingNo}.pdf`;

    return { trackingNo, labelUrl };
  },

  async cancel(_order: Order) {
  },

  normalizeEvent(raw: unknown): NormalizedEvent {
    const event = raw as { event: string; timestamp: string; location?: string };

    const statusMap: Record<string, string> = {
      picked_up: 'picked_up',
      in_transit: 'in_transit',
      out_for_delivery: 'out_for_delivery',
      delivered: 'delivered',
      exception: 'exception',
    };

    const carrierStatus = event.event || 'unknown';
    const shippitStatus = statusMap[carrierStatus] || 'unknown';

    const result: NormalizedEvent = {
      carrierStatus,
      shippitStatus,
      date: new Date(event.timestamp),
    };

    if (event.location !== undefined) {
      result.location = event.location;
    }

    return result;
  },
};
