import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { parcels, orders } from '../db/schema.js';
import type { TrackingEventRepository } from '../repositories/tracking-event.repository.js';
import type { Carrier } from '../carriers/carrier.js';

export function createTrackingService(
  trackingEventRepository: TrackingEventRepository,
  carrierRegistry: Map<string, Carrier>
) {
  return {
    async ingest(input: { carrierCode: string; trackingNo: string; rawEvent: unknown }) {
      const carrier = carrierRegistry.get(input.carrierCode);
      if (!carrier) {
        throw new Error(`Carrier not found: ${input.carrierCode}`);
      }

      const normalized = carrier.normalizeEvent(input.rawEvent);

      const [order] = await db.select().from(orders).where(eq(orders.trackingNo, input.trackingNo));
      if (!order) {
        throw new Error(`Order not found with tracking number: ${input.trackingNo}`);
      }

      const [parcel] = await db.select().from(parcels).where(eq(parcels.orderId, order.id));
      if (!parcel) {
        throw new Error(`Parcel not found for order: ${input.trackingNo}`);
      }

      const createInput: {
        parcelId: string;
        carrierStatus: string;
        shippitStatus: string;
        date: Date;
        rawData: unknown;
        location?: string;
      } = {
        parcelId: parcel.id,
        carrierStatus: normalized.carrierStatus,
        shippitStatus: normalized.shippitStatus,
        date: normalized.date,
        rawData: input.rawEvent,
      };

      if (normalized.location !== undefined) {
        createInput.location = normalized.location;
      }

      return trackingEventRepository.create(createInput);
    },
  };
}

export type TrackingService = ReturnType<typeof createTrackingService>;
