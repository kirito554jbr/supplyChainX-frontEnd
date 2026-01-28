import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState, customerAdapter } from './customer.reducer';

export const selectCustomerState = createFeatureSelector<CustomerState>('customers');

export const {
  selectIds: selectCustomerIds,
  selectEntities: selectCustomerEntities,
  selectAll: selectAllCustomers,
  selectTotal: selectCustomersTotal
} = customerAdapter.getSelectors(selectCustomerState);

export const selectCustomersLoading = createSelector(
  selectCustomerState,
  (state: CustomerState) => state.loading
);

export const selectCustomersError = createSelector(
  selectCustomerState,
  (state: CustomerState) => state.error
);

export const selectSelectedCustomerId = createSelector(
  selectCustomerState,
  (state: CustomerState) => state.selectedCustomerId
);

export const selectSelectedCustomer = createSelector(
  selectCustomerEntities,
  selectSelectedCustomerId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

