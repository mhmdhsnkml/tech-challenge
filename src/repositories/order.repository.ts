import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { orders, parcels, products } from '../db/schema.js';
import type { OrderStatus, ServiceLevel } from '../domain/types.js';

export interface OrderInput {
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
  parcels: Array<{
    weight: number;
    depth: number;
    length: number;
    width: number;
  }>;
  products: Array<{
    title: string;
    sku: string;
    quantity: number;
    price: number;
  }>;
}

export function createOrderRepository() {
  return {
    async create(input: OrderInput) {
      // Create order with flattened pickup and delivery fields
      const [order] = await db
        .insert(orders)
        .values({
          slug: input.slug,
          merchantId: input.merchantId,
          courierId: input.courierId,
          pickupName: input.pickupLocation.name,
          pickupAddress: input.pickupLocation.address,
          pickupSuburb: input.pickupLocation.suburb,
          pickupState: input.pickupLocation.state,
          pickupPostcode: input.pickupLocation.postcode,
          pickupCountryCode: input.pickupLocation.countryCode,
          pickupContactName: input.pickupLocation.contactName,
          pickupPhone: input.pickupLocation.phone,
          deliveryName: input.deliveryLocation.name,
          deliveryAddress: input.deliveryLocation.address,
          deliverySuburb: input.deliveryLocation.suburb,
          deliveryState: input.deliveryLocation.state,
          deliveryPostcode: input.deliveryLocation.postcode,
          deliveryCountryCode: input.deliveryLocation.countryCode,
          deliveryContactName: input.deliveryLocation.contactName,
          deliveryPhone: input.deliveryLocation.phone,
          status: 'order_placed' as OrderStatus,
          serviceLevel: input.serviceLevel,
        })
        .returning();

      if (!order) {
        throw new Error('Failed to create order');
      }

      const createdParcels = await db
        .insert(parcels)
        .values(
          input.parcels.map((p) => ({
            orderId: order.id,
            weight: p.weight,
            depth: p.depth,
            length: p.length,
            width: p.width,
          }))
        )
        .returning();

      await db
        .insert(products)
        .values(
          input.products.map((p) => ({
            orderId: order.id,
            title: p.title,
            sku: p.sku,
            quantity: p.quantity,
            price: p.price,
          }))
        );

      return {
        ...order,
        pickupLocation: {
          name: order.pickupName,
          address: order.pickupAddress,
          suburb: order.pickupSuburb,
          state: order.pickupState,
          postcode: order.pickupPostcode,
          countryCode: order.pickupCountryCode,
          contactName: order.pickupContactName,
          phone: order.pickupPhone,
        },
        deliveryLocation: {
          name: order.deliveryName,
          address: order.deliveryAddress,
          suburb: order.deliverySuburb,
          state: order.deliveryState,
          postcode: order.deliveryPostcode,
          countryCode: order.deliveryCountryCode,
          contactName: order.deliveryContactName,
          phone: order.deliveryPhone,
        },
        parcels: createdParcels,
      };
    },

    async getBySlug(slug: string) {
      const [order] = await db.select().from(orders).where(eq(orders.slug, slug));
      if (!order) return null;

      const orderParcels = await db.select().from(parcels).where(eq(parcels.orderId, order.id));

      const orderProducts = await db.select().from(products).where(eq(products.orderId, order.id));

      return {
        ...order,
        pickupLocation: {
          name: order.pickupName,
          address: order.pickupAddress,
          suburb: order.pickupSuburb,
          state: order.pickupState,
          postcode: order.pickupPostcode,
          countryCode: order.pickupCountryCode,
          contactName: order.pickupContactName,
          phone: order.pickupPhone,
        },
        deliveryLocation: {
          name: order.deliveryName,
          address: order.deliveryAddress,
          suburb: order.deliverySuburb,
          state: order.deliveryState,
          postcode: order.deliveryPostcode,
          countryCode: order.deliveryCountryCode,
          contactName: order.deliveryContactName,
          phone: order.deliveryPhone,
        },
        parcels: orderParcels,
        products: orderProducts,
      };
    },

    async list() {
      return db.select().from(orders);
    },

    async update(slug: string, updates: Partial<{ status: OrderStatus; trackingNo: string; labelUrl: string }>) {
      const [order] = await db
        .update(orders)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(orders.slug, slug))
        .returning();
      if (!order) return null;

      // Re-fetch parcels for consistency with getBySlug
      const orderParcels = await db.select().from(parcels).where(eq(parcels.orderId, order.id));

      return {
        ...order,
        pickupLocation: {
          name: order.pickupName,
          address: order.pickupAddress,
          suburb: order.pickupSuburb,
          state: order.pickupState,
          postcode: order.pickupPostcode,
          countryCode: order.pickupCountryCode,
          contactName: order.pickupContactName,
          phone: order.pickupPhone,
        },
        deliveryLocation: {
          name: order.deliveryName,
          address: order.deliveryAddress,
          suburb: order.deliverySuburb,
          state: order.deliveryState,
          postcode: order.deliveryPostcode,
          countryCode: order.deliveryCountryCode,
          contactName: order.deliveryContactName,
          phone: order.deliveryPhone,
        },
        parcels: orderParcels,
      };
    },
  };
}

export type OrderRepository = ReturnType<typeof createOrderRepository>;
