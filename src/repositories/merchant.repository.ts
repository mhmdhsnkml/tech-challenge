import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { merchants } from '../db/schema.js';

export function createMerchantRepository() {
  return {
    async create(input: { name: string; apiKey: string; webhookUrl?: string; contactEmail: string }) {
      const [merchant] = await db.insert(merchants).values(input).returning();
      return merchant;
    },

    async list() {
      return db.select().from(merchants);
    },
  };
}

export type MerchantRepository = ReturnType<typeof createMerchantRepository>;
