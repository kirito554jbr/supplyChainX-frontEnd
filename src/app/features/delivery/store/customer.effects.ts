import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { CustomerService } from '../services/customer.service';
import * as CustomerActions from './customer.actions';

@Injectable()
export class CustomerEffects {
  private actions$ = inject(Actions);
  private customerService = inject(CustomerService);

  loadCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.loadCustomers),
      switchMap(() =>
        this.customerService.getCustomers().pipe(
          map(customers => CustomerActions.loadCustomersSuccess({ customers })),
          catchError(error =>
            of(CustomerActions.loadCustomersFailure({ error: error.message }))
          )
        )
      )
    )
  );

  loadCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.loadCustomer),
      switchMap(action =>
        this.customerService.getCustomerById(action.id).pipe(
          map(customer => CustomerActions.loadCustomerSuccess({ customer })),
          catchError(error =>
            of(CustomerActions.loadCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.createCustomer),
      switchMap(action =>
        this.customerService.createCustomer(action.customer).pipe(
          map(customer => CustomerActions.createCustomerSuccess({ customer })),
          catchError(error =>
            of(CustomerActions.createCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.updateCustomer),
      switchMap(action =>
        this.customerService.updateCustomer(action.id, action.customer).pipe(
          map(customer => CustomerActions.updateCustomerSuccess({ customer })),
          catchError(error =>
            of(CustomerActions.updateCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.deleteCustomer),
      switchMap(action =>
        this.customerService.deleteCustomer(action.id).pipe(
          map(() => CustomerActions.deleteCustomerSuccess({ id: action.id })),
          catchError(error =>
            of(CustomerActions.deleteCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  // Reload customers after create, update, or delete
  reloadAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CustomerActions.createCustomerSuccess,
        CustomerActions.updateCustomerSuccess,
        CustomerActions.deleteCustomerSuccess
      ),
      map(() => CustomerActions.loadCustomers())
    )
  );
}

