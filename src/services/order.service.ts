import { transition } from '../domain/state-machine.js';
import { NotFoundError } from '../domain/errors.js';
import type { OrderRepository } from '../repositories/order.repository.js';
import type { CourierRepository } from '../repositories/courier.repository.js';
import type { Carrier } from '../carriers/carrier.js';
import type { ServiceLevel, OrderStatus, TransitionEvent } from '../domain/types.js';

export function createOrderService(orderRepository: OrderRepository, courierRepository: CourierRepository, carrierRegistry: Map<string, Carrier>) {
  return {
    async create(input: {
      slug: string;
      merchantId: string;
      courierId: string;
      serviceLevel: ServiceLevel;
      pickupLocation: {
        name: string;
        address: string;
        suburb: string;
        state: string;
        postcode: string;
        countryCode: string;
        contactName: string;
        phone: string;
      };
      deliveryLocation: {
        name: string;
        address: string;
        suburb: string;
        state: string;
        postcode: string;
        countryCode: string;
        contactName: string;
        phone: string;
      };
      parcels: Array<{ weight: number; depth: number; length: number; width: number }>;
      products: Array<{ title: string; sku: string; quantity: number; price: number }>;
    }) {
      const order = await orderRepository.create(input);

      return order;
    },

    async getBySlug(slug: string) {
      const order = await orderRepository.getBySlug(slug);
      if (!order) {
        throw new NotFoundError(`Order not found: ${slug}`);
      }
      return order;
    },

    async list() {
      return orderRepository.list();
    },

    async transition(slug: string, event: string) {
      const order = await orderRepository.getBySlug(slug);
      if (!order) {
        throw new NotFoundError(`Order not found: ${slug}`);
      }

      const nextStatus = transition(order.status as OrderStatus, event as TransitionEvent);

      const updates: { status: OrderStatus; trackingNo?: string; labelUrl?: string } = { status: nextStatus };

      if (event === 'label') {
        const courier = await courierRepository.getById(order.courierId);
        if (!courier) {
          throw new Error('Courier not found');
        }

        const carrier = carrierRegistry.get(courier.code);
        if (!carrier) {
          throw new Error(`Carrier implementation not found: ${courier.code}`);
        }

        const carrierOrder = {
          id: order.id,
          slug: order.slug,
          serviceLevel: order.serviceLevel as ServiceLevel,
          pickupLocation: {
            suburb: order.pickupLocation?.suburb || '',
            state: order.pickupLocation?.state || '',
            postcode: order.pickupLocation?.postcode || '',
            countryCode: order.pickupLocation?.countryCode || '',
          },
          deliveryLocation: {
            suburb: order.deliveryLocation?.suburb || '',
            state: order.deliveryLocation?.state || '',
            postcode: order.deliveryLocation?.postcode || '',
            countryCode: order.deliveryLocation?.countryCode || '',
          },
          parcels: order.parcels.map((p: { id: string; weight: number; depth: number; length: number; width: number }) => ({
            id: p.id,
            weight: p.weight,
            depth: p.depth,
            length: p.length,
            width: p.width,
          })),
        };

        const result = await carrier.book(carrierOrder);
        updates.trackingNo = result.trackingNo;
        updates.labelUrl = result.labelUrl;
      }

      if (event === 'cancel') {
        const courier = await courierRepository.getById(order.courierId);
        if (!courier) {
          throw new Error('Courier not found');
        }

        const carrier = carrierRegistry.get(courier.code);
        if (!carrier) {
          throw new Error(`Carrier implementation not found: ${courier.code}`);
        }

        const carrierOrder = {
          id: order.id,
          slug: order.slug,
          serviceLevel: order.serviceLevel as ServiceLevel,
          pickupLocation: {
            suburb: order.pickupLocation?.suburb || '',
            state: order.pickupLocation?.state || '',
            postcode: order.pickupLocation?.postcode || '',
            countryCode: order.pickupLocation?.countryCode || '',
          },
          deliveryLocation: {
            suburb: order.deliveryLocation?.suburb || '',
            state: order.deliveryLocation?.state || '',
            postcode: order.deliveryLocation?.postcode || '',
            countryCode: order.deliveryLocation?.countryCode || '',
          },
          parcels: order.parcels.map((p: { id: string; weight: number; depth: number; length: number; width: number }) => ({
            id: p.id,
            weight: p.weight,
            depth: p.depth,
            length: p.length,
            width: p.width,
          })),
        };

        await carrier.cancel(carrierOrder);
      }

      const updated = await orderRepository.update(slug, updates);
      return updated;
    },

    async bookOrders(slugs: string[]) {
      const results: Array<{ orders: string[]; manifestNo: string; success: boolean }> = [];
      const manifestNo = `MAN-${Date.now()}`;
      
      for (const slug of slugs) {
        try {
          await this.transition(slug, 'book');
        } catch (error) {
          results.push({ orders: [slug], manifestNo, success: false });
          continue;
        }
      }

      const successfulOrders = slugs.filter(slug => {
        const result = results.find(r => r.orders.includes(slug));
        return !result || result.success;
      });

      if (successfulOrders.length > 0) {
        results.push({ orders: successfulOrders, manifestNo, success: true });
      }

      return results;
    },
  };
}

export type OrderService = ReturnType<typeof createOrderService>;
