import { createFeatureSelector, createSelector } from '@ngrx/store';
import { OrderState } from './order.reducer';
import { OrderResponseDTO } from '../../../../core/models/delivery.model';

// Feature selector
export const selectOrderState = createFeatureSelector<OrderState>('orders');

// Select all orders
export const selectAllOrders = createSelector(
  selectOrderState,
  (state) => state.orders
);

// Select selected order
export const selectSelectedOrder = createSelector(
  selectOrderState,
  (state) => state.selectedOrder
);

// Select loading state
export const selectOrdersLoading = createSelector(
  selectOrderState,
  (state) => state.loading
);

// Select error
export const selectOrdersError = createSelector(
  selectOrderState,
  (state) => state.error
);

// Select order by ID (parameterized selector)
export const selectOrderById = (orderId: number) =>
  createSelector(
    selectAllOrders,
    (orders: OrderResponseDTO[]) => orders.find((order: OrderResponseDTO) => order.idOrder === orderId)
  );

// Select order by customer ID (parameterized selector)
export const selectOrderByCustomerId = (customerId: number) =>
  createSelector(
    selectAllOrders,
    (orders: OrderResponseDTO[]) => orders.find((order: OrderResponseDTO) => order.customer_id === customerId)
  );

// Select orders by product ID
export const selectOrdersByProductId = (productId: number) =>
  createSelector(
    selectAllOrders,
    (orders: OrderResponseDTO[]) => orders.filter((order: OrderResponseDTO) => order.product_id === productId)
  );

// Select orders by status
export const selectOrdersByStatus = (status: string) =>
  createSelector(
    selectAllOrders,
    (orders: OrderResponseDTO[]) => orders.filter((order: OrderResponseDTO) => order.status === status)
  );

// Select total orders count
export const  selectTotalOrdersCount = createSelector(
  selectAllOrders,
  (orders: OrderResponseDTO[]) => orders.length
);


export const selectOrdersCountByStatus = (status: string) =>
  createSelector(
    selectAllOrders,
    (orders: OrderResponseDTO[]) => orders.filter((order: OrderResponseDTO) => order.status === status).length
  );

// Select if there are any orders
export const selectHasOrders = createSelector(
  selectAllOrders,
  (orders: OrderResponseDTO[]) => orders.length > 0
);
