import type { Carrier, QuoteRequest, Order, NormalizedEvent } from './carrier.js';

export const mockPriority: Carrier = {
  code: 'mock-priority',
  serviceLevel: 'priority',

  async quote(req: QuoteRequest) {
    const totalWeight = req.parcels.reduce((sum, p) => sum + p.weight, 0);
    const basePrice = 2500;
    const weightPrice = Math.floor(totalWeight / 1000) * 120;
    const priceCents = basePrice + weightPrice;

    return {
      priceCents,
      estimatedDeliveryDays: 1,
    };
  },

  async book(order: Order) {
    const trackingNo = `PRIORITY-${order.id}-${Date.now()}`;
    const labelUrl = `https://labels.example.com/${trackingNo}.pdf`;

    return { trackingNo, labelUrl };
  },

  async cancel(_order: Order) {
  },

  normalizeEvent(raw: unknown): NormalizedEvent {
    const event = raw as { event: string; occurredAt: string; place?: string };

    const statusMap: Record<string, string> = {
      booked: 'picked_up',
      collected: 'in_transit',
      out_for_delivery: 'out_for_delivery',
      delivered: 'delivered',
      issue: 'exception',
    };

    const carrierStatus = event.event || 'unknown';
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
