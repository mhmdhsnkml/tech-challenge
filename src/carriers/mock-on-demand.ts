import type { Carrier, QuoteRequest, Order, NormalizedEvent } from './carrier.js';

export const mockOnDemand: Carrier = {
  code: 'mock-on-demand',
  serviceLevel: 'on_demand',

  async quote(req: QuoteRequest) {
    const totalWeight = req.parcels.reduce((sum, p) => sum + p.weight, 0);
    const basePrice = 3000;
    const weightPrice = Math.floor(totalWeight / 1000) * 150;
    const priceCents = basePrice + weightPrice;

    return {
      priceCents,
      estimatedDeliveryDays: 0,
    };
  },

  async book(order: Order) {
    const trackingNo = `ON-DEMAND-${order.id}-${Date.now()}`;
    const labelUrl = `https://labels.example.com/${trackingNo}.pdf`;

    return { trackingNo, labelUrl };
  },

  async cancel(_order: Order) {
  },

  normalizeEvent(raw: unknown): NormalizedEvent {
    const event = raw as { status: string; timestamp: string; location?: string };

    const statusMap: Record<string, string> = {
      assigned: 'picked_up',
      en_route_pickup: 'picked_up',
      picked_up: 'in_transit',
      dropped_off: 'delivered',
      cancelled: 'exception',
    };

    const carrierStatus = event.status || 'unknown';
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
