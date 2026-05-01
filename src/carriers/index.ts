import type { Carrier } from './carrier.js';
import { mockStandard } from './mock-standard.js';
import { mockExpress } from './mock-express.js';
import { mockOnDemand } from './mock-on-demand.js';
import { mockPriority } from './mock-priority.js';

const carriers: Map<string, Carrier> = new Map([
  ['mock-standard', mockStandard],
  ['mock-express', mockExpress],
  ['mock-on-demand', mockOnDemand],
  ['mock-priority', mockPriority],
]);

export function getCarrier(code: string): Carrier {
  const carrier = carriers.get(code);
  if (!carrier) {
    throw new Error(`Carrier not found: ${code}`);
  }
  return carrier;
}
