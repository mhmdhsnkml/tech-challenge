import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { trackingEvents } from '../db/schema.js';

export function createTrackingEventRepository() {
  return {
    async create(input: {
      parcelId: string;
      carrierStatus: string;
      shippitStatus: string;
      date: Date;
      location?: string;
      rawData: unknown;
    }) {
      const [event] = await db.insert(trackingEvents).values(input).returning();
      return event;
    },
  };
}

export type TrackingEventRepository = ReturnType<typeof createTrackingEventRepository>;
