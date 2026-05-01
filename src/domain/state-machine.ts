import type { OrderStatus, TransitionEvent } from './types.js';
import { StateError } from './errors.js';

type TransitionTable = Record<OrderStatus, Record<TransitionEvent, OrderStatus | StateError>>;

const terminalStates: Set<OrderStatus> = new Set(['completed', 'cancelled']);

const transitionTable: TransitionTable = {
  processing: {
    place: 'order_placed',
    label: new StateError('Cannot label an order that has not been placed'),
    book: new StateError('Cannot book an order that has not been labelled'),
    pick_up: new StateError('Cannot pick up an order that has not been booked'),
    deliver: new StateError('Cannot deliver an order that has not been picked up'),
    cancel: 'cancelled',
  },
  order_placed: {
    place: new StateError('Order is already placed'),
    label: 'despatch_in_progress',
    book: new StateError('Cannot book an order that has not been labelled'),
    pick_up: new StateError('Cannot pick up an order that has not been booked'),
    deliver: new StateError('Cannot deliver an order that has not been picked up'),
    cancel: 'cancelled',
  },
  despatch_in_progress: {
    place: new StateError('Order is already placed'),
    label: 'despatch_in_progress',
    book: 'ready_for_pickup',
    pick_up: new StateError('Cannot pick up an order that has not been booked'),
    deliver: new StateError('Cannot deliver an order that has not been picked up'),
    cancel: 'cancelled',
  },
  ready_for_pickup: {
    place: new StateError('Order is already placed'),
    label: new StateError('Order is already labelled'),
    book: new StateError('Order is already booked'),
    pick_up: 'in_transit',
    deliver: new StateError('Cannot deliver an order that has not been picked up'),
    cancel: 'cancelled',
  },
  in_transit: {
    place: new StateError('Order is already placed'),
    label: new StateError('Order is already labelled'),
    book: new StateError('Order is already booked'),
    pick_up: new StateError('Order is already picked up'),
    deliver: 'completed',
    cancel: 'cancelled',
  },
  completed: {
    place: new StateError('Order is already completed'),
    label: new StateError('Order is already completed'),
    book: new StateError('Order is already completed'),
    pick_up: new StateError('Order is already completed'),
    deliver: new StateError('Order is already completed'),
    cancel: new StateError('Cannot cancel a completed order'),
  },
  cancelled: {
    place: new StateError('Order is cancelled'),
    label: new StateError('Order is cancelled'),
    book: new StateError('Order is cancelled'),
    pick_up: new StateError('Order is cancelled'),
    deliver: new StateError('Order is cancelled'),
    cancel: new StateError('Order is already cancelled'),
  },
};

export function transition(currentStatus: OrderStatus, event: TransitionEvent): OrderStatus {
  const result = transitionTable[currentStatus][event];

  if (result instanceof StateError) {
    throw result;
  }

  return result;
}

export function isTerminal(status: OrderStatus): boolean {
  return terminalStates.has(status);
}
