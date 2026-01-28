import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap, mergeMap } from 'rxjs/operators';
import { OrderService } from '../services/order.service';
import * as OrderActions from './order.actions';

@Injectable()
export class OrderEffects {
  private actions$ = inject(Actions);
  private orderService = inject(OrderService);

  // Load All Orders Effect
  loadOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrders),
      switchMap(() =>
        this.orderService.getOrders().pipe(
          map(orders => OrderActions.loadOrdersSuccess({ orders })),
          catchError(error =>
            of(OrderActions.loadOrdersFailure({
              error: error.message || 'Failed to load orders'
            }))
          )
        )
      )
    )
  );

  // Load Single Order Effect
  loadOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrder),
      switchMap(({ id }) =>
        this.orderService.getOrderById(id).pipe(
          map(order => OrderActions.loadOrderSuccess({ order })),
          catchError(error =>
            of(OrderActions.loadOrderFailure({
              error: error.message || 'Failed to load order'
            }))
          )
        )
      )
    )
  );

  // Create Order Effect
  createOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.createOrder),
      mergeMap(({ order }) =>
        this.orderService.createOrder(order).pipe(
          map(createdOrder => OrderActions.createOrderSuccess({ order: createdOrder })),
          catchError(error =>
            of(OrderActions.createOrderFailure({
              error: error.message || 'Failed to create order'
            }))
          )
        )
      )
    )
  );

  // Update Order Effect
  updateOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.updateOrder),
      mergeMap(({ id, order }) =>
        this.orderService.updateOrder(id, order).pipe(
          map(updatedOrder => OrderActions.updateOrderSuccess({ order: updatedOrder })),
          catchError(error =>
            of(OrderActions.updateOrderFailure({
              error: error.message || 'Failed to update order'
            }))
          )
        )
      )
    )
  );

  // Delete Order Effect
  deleteOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.deleteOrder),
      mergeMap(({ id }) =>
        this.orderService.deleteOrder(id).pipe(
          map(() => OrderActions.deleteOrderSuccess({ id })),
          catchError(error =>
            of(OrderActions.deleteOrderFailure({
              error: error.message || 'Failed to delete order'
            }))
          )
        )
      )
    )
  );
}

