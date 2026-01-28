import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { CustomerDTO } from '../../../../core/models/delivery.model';
import * as CustomerActions from './customer.actions';

export interface CustomerState extends EntityState<CustomerDTO> {
  loading: boolean;
  error: string | null;
  selectedCustomerId: number | null;
}

export const customerAdapter: EntityAdapter<CustomerDTO> = createEntityAdapter<CustomerDTO>({
  selectId: (customer: CustomerDTO) => customer.idCustomer!
});

export const customerInitialState: CustomerState = customerAdapter.getInitialState({
  loading: false,
  error: null,
  selectedCustomerId: null
});

export const customerReducer = createReducer(
  customerInitialState,

  // Load Customers
  on(CustomerActions.loadCustomers, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CustomerActions.loadCustomersSuccess, (state, { customers }) =>
    customerAdapter.setAll(customers, {
      ...state,
      loading: false
    })
  ),
  on(CustomerActions.loadCustomersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Load Customer by ID
  on(CustomerActions.loadCustomer, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CustomerActions.loadCustomerSuccess, (state, { customer }) =>
    customerAdapter.upsertOne(customer, {
      ...state,
      loading: false,
      selectedCustomerId: customer.idCustomer!
    })
  ),
  on(CustomerActions.loadCustomerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Create Customer
  on(CustomerActions.createCustomer, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CustomerActions.createCustomerSuccess, (state, { customer }) =>
    customerAdapter.addOne(customer, {
      ...state,
      loading: false
    })
  ),
  on(CustomerActions.createCustomerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Update Customer
  on(CustomerActions.updateCustomer, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CustomerActions.updateCustomerSuccess, (state, { customer }) =>
    customerAdapter.updateOne(
      { id: customer.idCustomer!, changes: customer },
      {
        ...state,
        loading: false
      }
    )
  ),
  on(CustomerActions.updateCustomerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Delete Customer
  on(CustomerActions.deleteCustomer, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CustomerActions.deleteCustomerSuccess, (state, { id }) =>
    customerAdapter.removeOne(id, {
      ...state,
      loading: false
    })
  ),
  on(CustomerActions.deleteCustomerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);

