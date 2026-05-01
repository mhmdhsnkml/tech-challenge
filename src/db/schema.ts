import { pgTable, serial, text, integer, boolean, timestamp, jsonb, uuid } from 'drizzle-orm/pg-core';
import type { OrderStatus, ServiceLevel } from '../domain/types.js';

export const merchants = pgTable('merchants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  apiKey: text('api_key').notNull(),
  webhookUrl: text('webhook_url'),
  contactEmail: text('contact_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const couriers = pgTable('couriers', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  slug: text('slug').notNull().unique(),
  serviceLevel: text('service_level').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const merchantCouriers = pgTable('merchant_couriers', {
  id: uuid('id').primaryKey().defaultRandom(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  courierId: uuid('courier_id').notNull().references(() => couriers.id),
  enabled: boolean('enabled').notNull().default(true),
  maxParcelWeight: integer('max_parcel_weight'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  merchantId: uuid('merchant_id').notNull().references(() => merchants.id),
  courierId: uuid('courier_id').notNull().references(() => couriers.id),
  pickupName: text('pickup_name'),
  pickupAddress: text('pickup_address'),
  pickupSuburb: text('pickup_suburb'),
  pickupState: text('pickup_state'),
  pickupPostcode: text('pickup_postcode'),
  pickupCountryCode: text('pickup_country_code'),
  pickupContactName: text('pickup_contact_name'),
  pickupPhone: text('pickup_phone'),
  deliveryName: text('delivery_name'),
  deliveryAddress: text('delivery_address'),
  deliverySuburb: text('delivery_suburb'),
  deliveryState: text('delivery_state'),
  deliveryPostcode: text('delivery_postcode'),
  deliveryCountryCode: text('delivery_country_code'),
  deliveryContactName: text('delivery_contact_name'),
  deliveryPhone: text('delivery_phone'),
  status: text('status').notNull().$type<OrderStatus>(),
  trackingNo: text('tracking_no'),
  serviceLevel: text('service_level').notNull().$type<ServiceLevel>(),
  labelUrl: text('label_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const parcels = pgTable('parcels', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').notNull().references(() => orders.id),
  weight: integer('weight').notNull(),
  depth: integer('depth').notNull(),
  length: integer('length').notNull(),
  width: integer('width').notNull(),
  labelNo: text('label_no'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').notNull().references(() => orders.id),
  title: text('title').notNull(),
  sku: text('sku').notNull(),
  quantity: integer('quantity').notNull(),
  price: integer('price').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const trackingEvents = pgTable('tracking_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  parcelId: uuid('parcel_id').notNull().references(() => parcels.id),
  carrierStatus: text('carrier_status').notNull(),
  shippitStatus: text('shippit_status').notNull(),
  date: timestamp('date').notNull(),
  location: text('location'),
  rawData: jsonb('raw_data').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
