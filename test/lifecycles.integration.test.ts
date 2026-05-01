import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import Fastify from 'fastify';
import buildApp from '../src/app.js';
import { db, client } from '../src/db/client.js';
import { merchants, couriers } from '../src/db/schema.js';
import { eq } from 'drizzle-orm';

describe('Two lifecycles (Standard, On-demand)', async () => {
  let app: ReturnType<typeof Fastify>;
  let merchantId: string;
  let courierId: string;

  before(async () => {
    app = Fastify({ logger: { level: 'error' } });
    await app.register(buildApp);

    const [merchant] = await db.select().from(merchants).where(eq(merchants.name, 'Acme Retail'));
    const [courier] = await db.select().from(couriers).where(eq(couriers.code, 'mock-standard'));

    if (!merchant || !courier) {
      throw new Error('Seed data not found. Run npm run db:reset first.');
    }

    merchantId = merchant.id;
    courierId = courier.id;
  });

  after(async () => {
    await app.close();
    await client.end();
  });

  describe('Standard lifecycle', () => {
    let orderSlug: string;

    it('quote → create → label → book → pick_up → deliver', async () => {
      // 1. Get quote first (quote-first lifecycle per one-workflow.md)
      const quotePayload = {
        origin: { suburb: 'Collingwood', state: 'VIC', postcode: '3066', countryCode: 'AU' },
        destination: { suburb: 'Fitzroy', state: 'VIC', postcode: '3065', countryCode: 'AU' },
        parcels: [{ weight: 2500, depth: 10, length: 20, width: 15 }],
      };

      const quoteResponse = await app.inject({
        method: 'POST',
        url: '/quote',
        payload: quotePayload,
      });
      assert.strictEqual(quoteResponse.statusCode, 200);
      const quoteBody = JSON.parse(quoteResponse.body);
      assert.ok(quoteBody.quotes, 'should have quotes array');
      assert.strictEqual(quoteBody.quotes.length, 1, 'default returns cheapest only');
      const cheapestQuote = quoteBody.quotes[0];
      assert.ok(cheapestQuote.courierCode);
      assert.ok(cheapestQuote.priceCents);

      // 2. Resolve courierCode to courierId (needed for order creation)
      const couriersResponse = await app.inject({
        method: 'GET',
        url: '/couriers',
      });
      assert.strictEqual(couriersResponse.statusCode, 200);
      const couriersBody = JSON.parse(couriersResponse.body);
      const selectedCourier = couriersBody.find((c: { code: string }) => c.code === cheapestQuote.courierCode);
      assert.ok(selectedCourier, 'should find matching courier');
      const selectedCourierId = selectedCourier.id;

      // 3. Create order using quoted courier
      const payload = {
        merchantId,
        courierId: selectedCourierId,
        serviceLevel: cheapestQuote.serviceLevel,
        pickupLocation: {
          name: 'Warehouse',
          address: '123 Smith St',
          suburb: 'Collingwood',
          state: 'VIC',
          postcode: '3066',
          countryCode: 'AU',
          contactName: 'John Doe',
          phone: '0412345678',
        },
        deliveryLocation: {
          name: 'Customer',
          address: '456 Johnson St',
          suburb: 'Fitzroy',
          state: 'VIC',
          postcode: '3065',
          countryCode: 'AU',
          contactName: 'Jane Smith',
          phone: '0498765432',
        },
        parcels: [{ weight: 2500, depth: 10, length: 20, width: 15 }],
        products: [{ title: 'Widget', sku: 'WID-001', quantity: 1, price: 2999 }],
      };

      const createResponse = await app.inject({
        method: 'POST',
        url: '/orders',
        payload,
      });
      assert.strictEqual(createResponse.statusCode, 201);
      const createBody = JSON.parse(createResponse.body);
      assert.ok(createBody.id, 'order should have an id');
      assert.ok(createBody.slug, 'order should have a slug');
      assert.strictEqual(createBody.status, 'order_placed');
      assert.strictEqual(createBody.serviceLevel, 'standard');
      assert.strictEqual(createBody.trackingNo, null);
      assert.ok(createBody.pickupLocation, 'order should have pickupLocation');
      assert.ok(createBody.deliveryLocation, 'order should have deliveryLocation');
      assert.strictEqual(createBody.pickupLocation.suburb, 'Collingwood');
      assert.strictEqual(createBody.deliveryLocation.suburb, 'Fitzroy');
      orderSlug = createBody.slug;

      const labelResponse = await app.inject({
        method: 'GET',
        url: `/orders/${orderSlug}/label`,
      });
      assert.strictEqual(labelResponse.statusCode, 200);
      const labelBody = JSON.parse(labelResponse.body);
      assert.strictEqual(labelBody.status, 'despatch_in_progress');
      assert.ok(labelBody.trackingNo);
      assert.ok(labelBody.labelUrl);

      const bookResponse = await app.inject({
        method: 'POST',
        url: '/book',
        payload: { orders: [orderSlug] },
      });
      assert.strictEqual(bookResponse.statusCode, 200);
      const bookBody = JSON.parse(bookResponse.body);
      assert.strictEqual(bookBody.count, 1);
      assert.strictEqual(bookBody.response[0].success, true);

      const pickupResponse = await app.inject({
        method: 'POST',
        url: `/orders/${orderSlug}/transitions`,
        payload: { event: 'pick_up' },
      });
      assert.strictEqual(pickupResponse.statusCode, 200);
      const pickupBody = JSON.parse(pickupResponse.body);
      assert.strictEqual(pickupBody.status, 'in_transit');

      const deliverResponse = await app.inject({
        method: 'POST',
        url: `/orders/${orderSlug}/transitions`,
        payload: { event: 'deliver' },
      });
      assert.strictEqual(deliverResponse.statusCode, 200);
      const deliverBody = JSON.parse(deliverResponse.body);
      assert.strictEqual(deliverBody.status, 'completed');
    });
  });

  describe('On-demand lifecycle', () => {
    it('create → label (auto-booked, no book call needed)', async () => {
      const payload = {
        merchantId,
        courierId,
        serviceLevel: 'on_demand',
        pickupLocation: {
          name: 'Warehouse',
          address: '123 Smith St',
          suburb: 'Collingwood',
          state: 'VIC',
          postcode: '3066',
          countryCode: 'AU',
          contactName: 'John Doe',
          phone: '0412345678',
        },
        deliveryLocation: {
          name: 'On-Demand Customer',
          address: '789 Express Rd',
          suburb: 'Richmond',
          state: 'VIC',
          postcode: '3121',
          countryCode: 'AU',
          contactName: 'On-Demand Customer',
          phone: '0411222333',
        },
        parcels: [{ weight: 2500, depth: 10, length: 20, width: 15 }],
        products: [{ title: 'Widget', sku: 'WID-001', quantity: 1, price: 2999 }],
      };

      const createResponse = await app.inject({
        method: 'POST',
        url: '/orders',
        payload,
      });
      assert.strictEqual(createResponse.statusCode, 201);

      const createBody = JSON.parse(createResponse.body);
      assert.strictEqual(createBody.status, 'order_placed');
      const orderSlug = createBody.slug;

      // Call label - this auto-books for on-demand
      const labelResponse = await app.inject({
        method: 'GET',
        url: `/orders/${orderSlug}/label`,
      });
      assert.strictEqual(labelResponse.statusCode, 200);

      const labelBody = JSON.parse(labelResponse.body);
      assert.strictEqual(labelBody.status, 'despatch_in_progress');
      assert.ok(labelBody.trackingNo, 'should have trackingNo after label');
      assert.ok(labelBody.labelUrl, 'should have labelUrl after label');
    });
  });

  describe('Cancel transition', () => {
    it('cancel after create', async () => {
      const payload = {
        merchantId,
        courierId,
        serviceLevel: 'standard',
        pickupLocation: {
          name: 'Warehouse',
          address: '123 Smith St',
          suburb: 'Collingwood',
          state: 'VIC',
          postcode: '3066',
          countryCode: 'AU',
          contactName: 'John Doe',
          phone: '0412345678',
        },
        deliveryLocation: {
          name: 'Customer',
          address: '456 Johnson St',
          suburb: 'Fitzroy',
          state: 'VIC',
          postcode: '3065',
          countryCode: 'AU',
          contactName: 'Jane Smith',
          phone: '0498765432',
        },
        parcels: [{ weight: 2500, depth: 10, length: 20, width: 15 }],
        products: [{ title: 'Widget', sku: 'WID-001', quantity: 1, price: 2999 }],
      };

      const createResponse = await app.inject({
        method: 'POST',
        url: '/orders',
        payload,
      });
      assert.strictEqual(createResponse.statusCode, 201);
      const createBody = JSON.parse(createResponse.body);
      assert.strictEqual(createBody.status, 'order_placed');
      const orderSlug = createBody.slug;

      const cancelResponse = await app.inject({
        method: 'POST',
        url: `/orders/${orderSlug}/transitions`,
        payload: { event: 'cancel' },
      });
      assert.strictEqual(cancelResponse.statusCode, 200);
      const cancelBody = JSON.parse(cancelResponse.body);
      assert.strictEqual(cancelBody.status, 'cancelled');
    });

    it('cancel after label', async () => {
      const payload = {
        merchantId,
        courierId,
        serviceLevel: 'standard',
        pickupLocation: {
          name: 'Warehouse',
          address: '123 Smith St',
          suburb: 'Collingwood',
          state: 'VIC',
          postcode: '3066',
          countryCode: 'AU',
          contactName: 'John Doe',
          phone: '0412345678',
        },
        deliveryLocation: {
          name: 'Customer',
          address: '456 Johnson St',
          suburb: 'Fitzroy',
          state: 'VIC',
          postcode: '3065',
          countryCode: 'AU',
          contactName: 'Jane Smith',
          phone: '0498765432',
        },
        parcels: [{ weight: 2500, depth: 10, length: 20, width: 15 }],
        products: [{ title: 'Widget', sku: 'WID-001', quantity: 1, price: 2999 }],
      };

      const createResponse = await app.inject({
        method: 'POST',
        url: '/orders',
        payload,
      });
      assert.strictEqual(createResponse.statusCode, 201);
      const createBody = JSON.parse(createResponse.body);
      const orderSlug = createBody.slug;

      const labelResponse = await app.inject({
        method: 'GET',
        url: `/orders/${orderSlug}/label`,
      });
      assert.strictEqual(labelResponse.statusCode, 200);
      const labelBody = JSON.parse(labelResponse.body);
      assert.strictEqual(labelBody.status, 'despatch_in_progress');

      const cancelResponse = await app.inject({
        method: 'POST',
        url: `/orders/${orderSlug}/transitions`,
        payload: { event: 'cancel' },
      });
      assert.strictEqual(cancelResponse.statusCode, 200);
      const cancelBody = JSON.parse(cancelResponse.body);
      assert.strictEqual(cancelBody.status, 'cancelled');
    });
  });
});
