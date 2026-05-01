import { db } from './client.js';
import { merchants, couriers, merchantCouriers, orders, parcels, products, trackingEvents } from './schema.js';
import type { OrderStatus, ServiceLevel } from '../domain/types.js';

async function seed(force = false) {
  console.log('Checking if database is already seeded...');

  const existingMerchants = await db.select({ count: merchants.id }).from(merchants);
  if (existingMerchants.length > 0 && !force) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  if (force) {
    console.log('Force re-seeding: clearing existing data...');
    await db.delete(trackingEvents);
    await db.delete(products);
    await db.delete(parcels);
    await db.delete(orders);
    await db.delete(merchantCouriers);
    await db.delete(couriers);
    await db.delete(merchants);
  }

  console.log('Seeding database...');

  const [m1, m2] = await db
    .insert(merchants)
    .values([
      {
        name: 'Acme Retail',
        apiKey: 'acme-api-key-123',
        webhookUrl: 'https://acme.example.com/webhook',
        contactEmail: 'shipping@acme.example.com',
      },
      {
        name: 'Beta Store',
        apiKey: 'beta-api-key-456',
        webhookUrl: 'https://beta.example.com/webhook',
        contactEmail: 'logistics@beta.example.com',
      },
    ])
    .returning();
  const merchant1 = m1!;
  const merchant2 = m2!;

  const [c1, c2, c3, c4] = await db
    .insert(couriers)
    .values([
      {
        name: 'Mock Standard',
        code: 'mock-standard',
        slug: 'mock-standard',
        serviceLevel: 'standard',
      },
      {
        name: 'Mock Express',
        code: 'mock-express',
        slug: 'mock-express',
        serviceLevel: 'priority',
      },
      {
        name: 'Mock On-Demand',
        code: 'mock-on-demand',
        slug: 'mock-on-demand',
        serviceLevel: 'on_demand',
      },
      {
        name: 'Mock Priority',
        code: 'mock-priority',
        slug: 'mock-priority',
        serviceLevel: 'priority',
      },
    ])
    .returning();
  const courier1 = c1!;
  const courier2 = c2!;
  const courier3 = c3!;
  const courier4 = c4!;

  await db.insert(merchantCouriers).values([
    { merchantId: merchant1.id, courierId: courier1.id, enabled: true, maxParcelWeight: 25000 },
    { merchantId: merchant1.id, courierId: courier2.id, enabled: true, maxParcelWeight: 15000 },
    { merchantId: merchant1.id, courierId: courier3.id, enabled: true, maxParcelWeight: 15000 },
    { merchantId: merchant1.id, courierId: courier4.id, enabled: true, maxParcelWeight: 15000 },
    { merchantId: merchant2.id, courierId: courier1.id, enabled: true, maxParcelWeight: 25000 },
    { merchantId: merchant2.id, courierId: courier2.id, enabled: false, maxParcelWeight: 15000 },
    { merchantId: merchant2.id, courierId: courier3.id, enabled: true, maxParcelWeight: 15000 },
    { merchantId: merchant2.id, courierId: courier4.id, enabled: true, maxParcelWeight: 15000 },
  ]);

  const [o1, o2, o3, o4, o5, o6] = await db
    .insert(orders)
    .values([
      {
        slug: 'ord-order-placed-001',
        merchantId: merchant1.id,
        courierId: courier1.id,
        pickupName: 'Warehouse Manager',
        pickupAddress: '123 Warehouse St',
        pickupSuburb: 'Collingwood',
        pickupState: 'VIC',
        pickupPostcode: '3066',
        pickupCountryCode: 'AU',
        pickupContactName: 'Warehouse Manager',
        pickupPhone: '0412345678',
        deliveryName: 'John Customer',
        deliveryAddress: '456 Customer Ave',
        deliverySuburb: 'Fitzroy',
        deliveryState: 'VIC',
        deliveryPostcode: '3065',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'John Customer',
        deliveryPhone: '0498765432',
        status: 'order_placed' as OrderStatus,
        serviceLevel: 'standard' as ServiceLevel,
      },
      {
        slug: 'ord-despatch-in-progress-002',
        merchantId: merchant1.id,
        courierId: courier1.id,
        pickupName: 'Warehouse Manager',
        pickupAddress: '123 Warehouse St',
        pickupSuburb: 'Collingwood',
        pickupState: 'VIC',
        pickupPostcode: '3066',
        pickupCountryCode: 'AU',
        pickupContactName: 'Warehouse Manager',
        pickupPhone: '0412345678',
        deliveryName: 'Jane Customer',
        deliveryAddress: '789 Delivery Rd',
        deliverySuburb: 'Richmond',
        deliveryState: 'VIC',
        deliveryPostcode: '3121',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'Jane Customer',
        deliveryPhone: '0411222333',
        status: 'despatch_in_progress' as OrderStatus,
        trackingNo: 'MOCK-STD-001',
        serviceLevel: 'standard' as ServiceLevel,
        labelUrl: 'https://labels.example.com/MOCK-STD-001.pdf',
      },
      {
        slug: 'ord-intransit-003',
        merchantId: merchant2.id,
        courierId: courier1.id,
        pickupName: 'Warehouse Manager',
        pickupAddress: '123 Warehouse St',
        pickupSuburb: 'Collingwood',
        pickupState: 'VIC',
        pickupPostcode: '3066',
        pickupCountryCode: 'AU',
        pickupContactName: 'Warehouse Manager',
        pickupPhone: '0412345678',
        deliveryName: 'Jane Customer',
        deliveryAddress: '789 Delivery Rd',
        deliverySuburb: 'Richmond',
        deliveryState: 'VIC',
        deliveryPostcode: '3121',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'Jane Customer',
        deliveryPhone: '0411222333',
        status: 'in_transit' as OrderStatus,
        trackingNo: 'MOCK-STD-002',
        serviceLevel: 'standard' as ServiceLevel,
        labelUrl: 'https://labels.example.com/MOCK-STD-002.pdf',
      },
      {
        slug: 'ord-completed-004',
        merchantId: merchant1.id,
        courierId: courier2.id,
        pickupName: 'Warehouse Manager',
        pickupAddress: '123 Warehouse St',
        pickupSuburb: 'Collingwood',
        pickupState: 'VIC',
        pickupPostcode: '3066',
        pickupCountryCode: 'AU',
        pickupContactName: 'Warehouse Manager',
        pickupPhone: '0412345678',
        deliveryName: 'Alex Recipient',
        deliveryAddress: '987 Express Way',
        deliverySuburb: 'Carlton',
        deliveryState: 'VIC',
        deliveryPostcode: '3053',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'Alex Recipient',
        deliveryPhone: '0477889900',
        status: 'completed' as OrderStatus,
        trackingNo: 'MOCK-EXP-001',
        serviceLevel: 'priority' as ServiceLevel,
        labelUrl: 'https://labels.example.com/MOCK-EXP-001.pdf',
      },
      {
        slug: 'ord-ondemand-processed-005',
        merchantId: merchant1.id,
        courierId: courier3.id,
        pickupName: 'Warehouse Manager',
        pickupAddress: '456 Warehouse St',
        pickupSuburb: 'Richmond',
        pickupState: 'VIC',
        pickupPostcode: '3121',
        pickupCountryCode: 'AU',
        pickupContactName: 'Warehouse Manager',
        pickupPhone: '0412345678',
        deliveryName: 'On-Demand Customer',
        deliveryAddress: '789 Express Rd',
        deliverySuburb: 'Richmond',
        deliveryState: 'VIC',
        deliveryPostcode: '3121',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'On-Demand Customer',
        deliveryPhone: '0411222333',
        status: 'ready_for_pickup' as OrderStatus,
        serviceLevel: 'on_demand' as ServiceLevel,
        trackingNo: 'ON-DEMAND-5-1777368888142',
        labelUrl: 'https://labels.example.com/ON-DEMAND-5-1777368888142.pdf',
      },
      {
        slug: 'ord-priority-cancelled-006',
        merchantId: merchant2.id,
        courierId: courier4.id,
        pickupName: 'Priority Logistics',
        pickupAddress: '321 Priority Ln',
        pickupSuburb: 'South Melbourne',
        pickupState: 'VIC',
        pickupPostcode: '3205',
        pickupCountryCode: 'AU',
        pickupContactName: 'Priority Logistics',
        pickupPhone: '0433444555',
        deliveryName: 'Priority Recipient',
        deliveryAddress: '654 Priority Blvd',
        deliverySuburb: 'Port Melbourne',
        deliveryState: 'VIC',
        deliveryPostcode: '3207',
        deliveryCountryCode: 'AU',
        deliveryContactName: 'Priority Recipient',
        deliveryPhone: '0455566677',
        status: 'cancelled' as OrderStatus,
        serviceLevel: 'priority' as ServiceLevel,
      },
    ])
    .returning();
  const order1 = o1!;
  const order2 = o2!;
  const order3 = o3!;
  const order4 = o4!;
  const order5 = o5!;
  const order6 = o6!;

  const [p1, p2, p3, p4, p5, p6, p7, p8] = await db
    .insert(parcels)
    .values([
      { orderId: order1.id, weight: 2000, depth: 10, length: 20, width: 15, labelNo: 'LBL-001' },
      { orderId: order2.id, weight: 1500, depth: 8, length: 15, width: 12, labelNo: 'LBL-002' },
      { orderId: order3.id, weight: 3000, depth: 12, length: 25, width: 18, labelNo: 'LBL-003' },
      { orderId: order3.id, weight: 1800, depth: 9, length: 18, width: 14, labelNo: 'LBL-004' },
      { orderId: order4.id, weight: 1200, depth: 7, length: 14, width: 10, labelNo: 'LBL-005' },
      { orderId: order4.id, weight: 2500, depth: 11, length: 22, width: 16, labelNo: 'LBL-006' },
      { orderId: order5.id, weight: 1000, depth: 5, length: 10, width: 8, labelNo: 'LBL-007' },
      { orderId: order6.id, weight: 2200, depth: 9, length: 18, width: 13, labelNo: 'LBL-008' },
    ])
    .returning();
  const parcel3 = p3!;
  const parcel5 = p5!;

  await db.insert(products).values([
    { orderId: order1.id, title: 'Widget A', sku: 'WID-A-001', quantity: 2, price: 2999 },
    { orderId: order1.id, title: 'Gadget B', sku: 'GAD-B-001', quantity: 1, price: 4999 },
    { orderId: order2.id, title: 'Widget C', sku: 'WID-C-001', quantity: 3, price: 1999 },
    { orderId: order3.id, title: 'Gadget D', sku: 'GAD-D-001', quantity: 1, price: 7999 },
    { orderId: order3.id, title: 'Widget E', sku: 'WID-E-001', quantity: 2, price: 2499 },
    { orderId: order4.id, title: 'Premium Item F', sku: 'PRE-F-001', quantity: 1, price: 14999 },
    { orderId: order4.id, title: 'Accessory G', sku: 'ACC-G-001', quantity: 4, price: 999 },
    { orderId: order4.id, title: 'Component H', sku: 'COM-H-001', quantity: 2, price: 1599 },
    { orderId: order4.id, title: 'Part I', sku: 'PAR-I-001', quantity: 1, price: 3499 },
    { orderId: order4.id, title: 'Unit J', sku: 'UNI-J-001', quantity: 3, price: 899 },
    { orderId: order5.id, title: 'On-Demand Item K', sku: 'OND-K-001', quantity: 1, price: 5999 },
    { orderId: order6.id, title: 'Priority Item L', sku: 'PRI-L-001', quantity: 2, price: 3999 },
  ]);

  await db.insert(trackingEvents).values([
    {
      parcelId: parcel3.id,
      carrierStatus: 'picked_up',
      shippitStatus: 'picked_up',
      date: new Date(Date.now() - 86400000),
      location: 'South Melbourne, VIC',
      rawData: { event: 'picked_up', timestamp: Date.now() - 86400000 },
    },
    {
      parcelId: parcel5.id,
      carrierStatus: 'delivered',
      shippitStatus: 'delivered',
      date: new Date(Date.now() - 172800000),
      location: 'Carlton, VIC',
      rawData: { event: 'delivered', timestamp: Date.now() - 172800000 },
    },
  ]);

  console.log('Database seeded successfully!');
}

const force = process.argv.includes('--force');
seed(force)
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => process.exit(process.exitCode ?? 0));
