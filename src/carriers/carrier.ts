import type { ServiceLevel } from '../domain/types.js';

export interface QuoteRequest {
  origin: {
    suburb: string;
    state: string;
    postcode: string;
    countryCode: string;
  };
  destination: {
    suburb: string;
    state: string;
    postcode: string;
    countryCode: string;
  };
  parcels: Array<{
    weight: number;
    depth: number;
    length: number;
    width: number;
  }>;
  serviceLevel: ServiceLevel;
}

export interface Quote {
  priceCents: number;
  estimatedDeliveryDays: number;
}

export interface Order {
  id: string;
  slug: string;
  serviceLevel: ServiceLevel;
  pickupLocation: {
    suburb: string;
    state: string;
    postcode: string;
    countryCode: string;
  };
  deliveryLocation: {
    suburb: string;
    state: string;
    postcode: string;
    countryCode: string;
  };
  parcels: Array<{
    id: string;
    weight: number;
    depth: number;
    length: number;
    width: number;
  }>;
}

export interface BookResult {
  trackingNo: string;
  labelUrl: string;
}

export interface NormalizedEvent {
  carrierStatus: string;
  shippitStatus: string;
  date: Date;
  location?: string;
}

export interface Carrier {
  code: string;
  serviceLevel: ServiceLevel;
  quote(req: QuoteRequest): Promise<Quote>;
  book(order: Order): Promise<BookResult>;
  cancel(order: Order): Promise<void>;
  normalizeEvent(raw: unknown): NormalizedEvent;
}
