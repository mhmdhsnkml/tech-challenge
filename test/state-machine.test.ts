import { describe, it } from 'node:test';
import assert from 'node:assert';
import { transition, isTerminal } from '../src/domain/state-machine.js';
import { StateError } from '../src/domain/errors.js';

describe('state machine', () => {
  describe('happy path', () => {
    it('transitions from processing to order_placed', () => {
      assert.strictEqual(transition('processing', 'place'), 'order_placed');
    });

    it('transitions from order_placed to despatch_in_progress', () => {
      assert.strictEqual(transition('order_placed', 'label'), 'despatch_in_progress');
    });

    it('transitions from despatch_in_progress to ready_for_pickup', () => {
      assert.strictEqual(transition('despatch_in_progress', 'book'), 'ready_for_pickup');
    });

    it('transitions from ready_for_pickup to in_transit', () => {
      assert.strictEqual(transition('ready_for_pickup', 'pick_up'), 'in_transit');
    });

    it('transitions from in_transit to completed', () => {
      assert.strictEqual(transition('in_transit', 'deliver'), 'completed');
    });

    it('transitions from order_placed to cancelled', () => {
      assert.strictEqual(transition('order_placed', 'cancel'), 'cancelled');
    });

    it('transitions from despatch_in_progress to cancelled', () => {
      assert.strictEqual(transition('despatch_in_progress', 'cancel'), 'cancelled');
    });

    it('transitions from ready_for_pickup to cancelled', () => {
      assert.strictEqual(transition('ready_for_pickup', 'cancel'), 'cancelled');
    });

    it('transitions from in_transit to cancelled', () => {
      assert.strictEqual(transition('in_transit', 'cancel'), 'cancelled');
    });
  });

  describe('invalid transitions', () => {
    it('throws when trying to label an order that has not been placed', () => {
      assert.throws(
        () => transition('processing', 'label'),
        (error: Error) => error instanceof StateError && error.message === 'Cannot label an order that has not been placed'
      );
    });

    it('throws when trying to book an order that has not been labelled', () => {
      assert.throws(
        () => transition('order_placed', 'book'),
        (error: Error) => error instanceof StateError && error.message === 'Cannot book an order that has not been labelled'
      );
    });

    it('throws when trying to pick up an order that has not been booked', () => {
      assert.throws(
        () => transition('order_placed', 'pick_up'),
        (error: Error) => error instanceof StateError && error.message === 'Cannot pick up an order that has not been booked'
      );
    });

    it('throws when trying to deliver an order that has not been picked up', () => {
      assert.throws(
        () => transition('order_placed', 'deliver'),
        (error: Error) => error instanceof StateError && error.message === 'Cannot deliver an order that has not been picked up'
      );
    });

    it('throws when trying to place an order that is already placed', () => {
      assert.throws(
        () => transition('order_placed', 'place'),
        (error: Error) => error instanceof StateError && error.message === 'Order is already placed'
      );
    });

    it('throws when trying to cancel a completed order', () => {
      assert.throws(
        () => transition('completed', 'cancel'),
        (error: Error) => error instanceof StateError && error.message === 'Cannot cancel a completed order'
      );
    });

    it('throws when trying to cancel a cancelled order', () => {
      assert.throws(
        () => transition('cancelled', 'cancel'),
        (error: Error) => error instanceof StateError && error.message === 'Order is already cancelled'
      );
    });
  });

  describe('terminal states', () => {
    it('identifies completed as terminal', () => {
      assert.strictEqual(isTerminal('completed'), true);
    });

    it('identifies cancelled as terminal', () => {
      assert.strictEqual(isTerminal('cancelled'), true);
    });

    it('identifies processing as non-terminal', () => {
      assert.strictEqual(isTerminal('processing'), false);
    });

    it('identifies order_placed as non-terminal', () => {
      assert.strictEqual(isTerminal('order_placed'), false);
    });

    it('identifies despatch_in_progress as non-terminal', () => {
      assert.strictEqual(isTerminal('despatch_in_progress'), false);
    });

    it('identifies ready_for_pickup as non-terminal', () => {
      assert.strictEqual(isTerminal('ready_for_pickup'), false);
    });

    it('identifies in_transit as non-terminal', () => {
      assert.strictEqual(isTerminal('in_transit'), false);
    });
  });
});

