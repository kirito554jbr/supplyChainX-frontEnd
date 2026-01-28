import { createReducer, on } from '@ngrx/store';
import { OrderResponseDTO } from '../../../../core/models/delivery.model';
import * as OrderActions from './order.actions';

export interface OrderState {
  orders: OrderResponseDTO[];
  selectedOrder: OrderResponseDTO | null;
  loading: boolean;
  error: string | null;
}

export const orderInitialState: OrderState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null
};

export const orderReducer = createReducer(
  orderInitialState,

  // Load Orders
  on(OrderActions.loadOrders, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(OrderActions.loadOrdersSuccess, (state, { orders }) => ({
    ...state,
    orders,
    loading: false
  })),

  on(OrderActions.loadOrdersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Single Order
  on(OrderActions.loadOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(OrderActions.loadOrderSuccess, (state, { order }) => ({
    ...state,
    selectedOrder: order,
    loading: false,
    error: null
  })),

  on(OrderActions.loadOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Create Order
  on(OrderActions.createOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(OrderActions.createOrderSuccess, (state, { order }) => ({
    ...state,
    orders: [...state.orders, order],
    loading: false,
    error: null
  })),

  on(OrderActions.createOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Update Order
  on(OrderActions.updateOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(OrderActions.updateOrderSuccess, (state, { order }) => ({
    ...state,
    orders: state.orders.map(o =>
      o.idOrder === order.idOrder ? order : o
    ),
    selectedOrder: state.selectedOrder?.idOrder === order.idOrder
      ? order
      : state.selectedOrder,
    loading: false,
    error: null
  })),

  on(OrderActions.updateOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Delete Order
  on(OrderActions.deleteOrder, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(OrderActions.deleteOrderSuccess, (state, { id }) => ({
    ...state,
    orders: state.orders.filter(o => o.idOrder !== id),
    selectedOrder: state.selectedOrder?.idOrder === id
      ? null
      : state.selectedOrder,
    loading: false,
    error: null
  })),

  on(OrderActions.deleteOrderFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Select Order
  on(OrderActions.selectOrder, (state, { order }) => ({
    ...state,
    selectedOrder: order
  })),

  // Clear Order Selection
  on(OrderActions.clearOrderSelection, (state) => ({
    ...state,
    selectedOrder: null
  })),

  // Clear Errors
  on(OrderActions.clearOrderErrors, (state) => ({
    ...state,
    error: null
  }))
);
