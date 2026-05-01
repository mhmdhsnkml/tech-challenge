import type { Carrier } from '../carriers/carrier.js';
import type { QuoteRequest } from '../carriers/carrier.js';

export interface QuoteServiceRequest {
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
}

export interface QuoteResult {
  courierCode: string;
  serviceLevel: string;
  priceCents: number;
  estimatedDeliveryDays: number;
}

export function createQuoteService(carrierRegistry: Map<string, Carrier>) {
  return {
    async quote(req: QuoteServiceRequest, opts: { returnAllQuotes?: boolean }): Promise<QuoteResult[]> {
      const carriers = Array.from(carrierRegistry.values());
      const results = await Promise.all(
        carriers.map(async (c) => {
          const quote = await c.quote({ ...req, serviceLevel: c.serviceLevel });
          return {
            courierCode: c.code,
            serviceLevel: c.serviceLevel,
            priceCents: quote.priceCents,
            estimatedDeliveryDays: quote.estimatedDeliveryDays,
          };
        })
      );
      results.sort((a, b) => a.priceCents - b.priceCents);
      return opts.returnAllQuotes ? results : results.slice(0, 1);
    },
  };
}

export type QuoteService = ReturnType<typeof createQuoteService>;
