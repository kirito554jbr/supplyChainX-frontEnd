import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CustomerDTO } from '../../../../../core/models/delivery.model';
import {
  loadCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  selectAllCustomers,
  selectCustomersLoading,
  selectCustomersError
} from '../../store';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {
  // Observables from the store
  customers$: Observable<CustomerDTO[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  // Form for creating/editing customers
  customerForm: FormGroup;
  showCreateForm = false;

  // Edit mode tracking
  isEditMode = false;
  editingCustomerId: number | null = null;

  constructor(
    private store: Store,
    private fb: FormBuilder
  ) {
    // Select data from the store
    this.customers$ = this.store.select(selectAllCustomers);
    this.loading$ = this.store.select(selectCustomersLoading);
    this.error$ = this.store.select(selectCustomersError);

    // Initialize the form
    this.customerForm = this.fb.group({
      name: ['', Validators.required],
      adress: ['', Validators.required],
      city: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Dispatch action to load customers when component initializes
    this.store.dispatch(loadCustomers());
  }

  /**
   * Toggle create form visibility
   */
  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    this.isEditMode = false;
    this.editingCustomerId = null;
    if (!this.showCreateForm) {
      this.customerForm.reset();
    }
  }

  /**
   * Submit the create/update customer form
   */
  onSubmitCustomerForm(): void {
    if (this.customerForm.valid) {
      const customerData: CustomerDTO = this.customerForm.value;
      console.log('Form data:', customerData); // Debug log

      if (this.isEditMode && this.editingCustomerId !== null) {
        // Update existing customer
        console.log('Updating customer', this.editingCustomerId, 'with data:', customerData);
        this.store.dispatch(updateCustomer({ id: this.editingCustomerId, customer: customerData }));
      } else {
        // Create new customer
        console.log('Creating customer with data:', customerData);
        this.store.dispatch(createCustomer({ customer: customerData }));
      }

      this.toggleCreateForm();
    }
  }

  /**
   * Open edit form for an existing customer
   */
  onEditCustomer(customer: CustomerDTO): void {
    console.log('Editing customer:', customer);

    // Set edit mode
    this.isEditMode = true;
    this.editingCustomerId = customer.idCustomer!;
    this.showCreateForm = true;

    // Populate the form with customer data
    this.customerForm.patchValue({
      name: customer.name,
      adress: customer.adress,
      city: customer.city
    });
  }

  /**
   * Delete a customer
   */
  onDeleteCustomer(id: number): void {
    if (confirm('Are you sure you want to delete this customer?')) {
      this.store.dispatch(deleteCustomer({ id }));
    }
  }
}

