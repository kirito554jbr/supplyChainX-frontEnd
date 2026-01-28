import { createAction, props } from '@ngrx/store';
import { OrderDTO, OrderResponseDTO } from '../../../../core/models/delivery.model';

// Load All Orders
export const loadOrders = createAction(
  '[Order List] Load Orders'
);

export const loadOrdersSuccess = createAction(
  '[Order API] Load Orders Success',
  props<{ orders: OrderResponseDTO[] }>()
);

export const loadOrdersFailure = createAction(
  '[Order API] Load Orders Failure',
  props<{ error: string }>()
);

// Load Single Order by ID
export const loadOrder = createAction(
  '[Order Detail] Load Order',
  props<{ id: number }>()
);

export const loadOrderSuccess = createAction(
  '[Order API] Load Order Success',
  props<{ order: OrderResponseDTO }>()
);

export const loadOrderFailure = createAction(
  '[Order API] Load Order Failure',
  props<{ error: string }>()
);

// Create Order
export const createOrder = createAction(
  '[Order Create] Create Order',
  props<{ order: OrderDTO }>()
);

export const createOrderSuccess = createAction(
  '[Order API] Create Order Success',
  props<{ order: OrderResponseDTO }>()
);

export const createOrderFailure = createAction(
  '[Order API] Create Order Failure',
  props<{ error: string }>()
);

// Update Order
export const updateOrder = createAction(
  '[Order Edit] Update Order',
  props<{ id: number; order: OrderDTO }>()
);

export const updateOrderSuccess = createAction(
  '[Order API] Update Order Success',
  props<{ order: OrderResponseDTO }>()
);

export const updateOrderFailure = createAction(
  '[Order API] Update Order Failure',
  props<{ error: string }>()
);

// Delete Order
export const deleteOrder = createAction(
  '[Order Delete] Delete Order',
  props<{ id: number }>()
);

export const deleteOrderSuccess = createAction(
  '[Order API] Delete Order Success',
  props<{ id: number }>()
);

export const deleteOrderFailure = createAction(
  '[Order API] Delete Order Failure',
  props<{ error: string }>()
);

// Select Order (UI state management)
export const selectOrder = createAction(
  '[Order List] Select Order',
  props<{ order: OrderResponseDTO | null }>()
);

// Clear Order Selection
export const clearOrderSelection = createAction(
  '[Order] Clear Order Selection'
);

// Clear Errors
export const clearOrderErrors = createAction(
  '[Order] Clear Errors'
);

