export type OrderStatus =
  | 'processing'
  | 'order_placed'
  | 'despatch_in_progress'
  | 'ready_for_pickup'
  | 'in_transit'
  | 'completed'
  | 'cancelled';

export type TransitionEvent = 'place' | 'label' | 'book' | 'pick_up' | 'deliver' | 'cancel';

export type ServiceLevel = 'standard' | 'express' | 'click_and_collect' | 'on_demand' | 'priority';
