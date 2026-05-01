import type { CourierRepository } from '../repositories/courier.repository.js';

export function createCourierService(courierRepository: CourierRepository) {
  return {
    async list() {
      return courierRepository.list();
    },
  };
}

export type CourierService = ReturnType<typeof createCourierService>;
