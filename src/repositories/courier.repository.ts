import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { couriers } from '../db/schema.js';

export function createCourierRepository() {
  return {
    async list() {
      return db.select().from(couriers);
    },

    async getById(id: string) {
      const [courier] = await db.select().from(couriers).where(eq(couriers.id, id));
      return courier || null;
    },
  };
}

export type CourierRepository = ReturnType<typeof createCourierRepository>;
