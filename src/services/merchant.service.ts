import type { MerchantRepository } from '../repositories/merchant.repository.js';

export function createMerchantService(merchantRepository: MerchantRepository) {
  return {
    async create(input: { name: string; apiKey: string; webhookUrl?: string; contactEmail: string }) {
      return merchantRepository.create(input);
    },

    async list() {
      return merchantRepository.list();
    },
  };
}

export type MerchantService = ReturnType<typeof createMerchantService>;
