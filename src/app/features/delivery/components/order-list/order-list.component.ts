import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { OrderDTO, OrderResponseDTO, StatusOrder, CustomerDTO } from '../../../../../core/models/delivery.model';
import { ProductResponseDTO } from '../../../../../core/models/production.module';
import { environment } from '../../../../../core/config/environment';
import { CUSTOMERS_API } from '../../../../../api/customer.api';
import { PRODUCTS_API } from '../../../../../api/product.api';
import {
  loadOrders,
  createOrder,
  updateOrder,
  deleteOrder,
  selectAllOrders,
  selectOrdersLoading,
  selectOrdersError
} from '../../store';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {
  // Observables from the store
  orders$: Observable<OrderResponseDTO[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  // Form for creating new orders
  orderForm: FormGroup;
  showCreateForm = false;

  // Edit mode tracking
  isEditMode = false;
  editingOrderId: number | null = null;

  // Data for dropdowns
  customers: CustomerDTO[] = [];
  products: ProductResponseDTO[] = [];
  statuses = Object.values(StatusOrder);

  constructor(
    private store: Store,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    // Select data from the store
    this.orders$ = this.store.select(selectAllOrders);
    this.loading$ = this.store.select(selectOrdersLoading);
    this.error$ = this.store.select(selectOrdersError);

    // Initialize the form
    this.orderForm = this.fb.group({
      customer_id: ['', Validators.required],
      product_id: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      status: [StatusOrder.EN_PREPARATION, Validators.required]
    });
  }

  ngOnInit(): void {
    // Dispatch action to load orders when component initializes
    this.store.dispatch(loadOrders());

    // Load customers and products for the dropdowns
    this.loadCustomers();
    this.loadProducts();
  }

  /**
   * Load customers from API
   */
  loadCustomers(): void {
    this.http.get<CustomerDTO[]>(`${environment.apiUrl}${CUSTOMERS_API.GET_ALL}`)
      .subscribe({
        next: (data) => {
          console.log('Customers loaded:', data);
          this.customers = data;
        },
        error: (err) => console.error('Error loading customers:', err)
      });
  }

  /**
   * Load products from API
   */
  loadProducts(): void {
    this.http.get<ProductResponseDTO[]>(`${environment.apiUrl}${PRODUCTS_API.GET_ALL}`)
      .subscribe({
        next: (data) => {
          console.log('Products loaded:', data);
          this.products = data;
        },
        error: (err) => console.error('Error loading products:', err)
      });
  }

  /**
   * Get the ID from a customer object (handles different field names)
   */
  getCustomerId(customer: CustomerDTO): number | undefined {
    return customer.idCustomer;
  }

  /**
   * Get the ID from a product object (handles different field names)
   */
  getProductId(product: ProductResponseDTO): number | undefined {
    return product.idProduct || (product as any).id || (product as any).productId;
  }

  /**
   * Toggle create form visibility
   */
  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    this.isEditMode = false;
    this.editingOrderId = null;
    if (!this.showCreateForm) {
      this.orderForm.reset({
        customer_id: '',
        product_id: '',
        quantity: 1,
        status: StatusOrder.EN_PREPARATION
      });
    }
  }

  /**
   * Submit the create/update order form
   */
  onSubmitCreateOrder(): void {
    if (this.orderForm.valid) {
      const formValue = this.orderForm.value;
      console.log('Form raw values:', formValue); // Debug log

      // Convert string IDs from select elements to numbers
      const customerId = Number(formValue.customer_id);
      const productId = Number(formValue.product_id);

      // Validate that IDs are valid numbers
      if (isNaN(customerId) || customerId === 0) {
        alert('Please select a valid customer');
        return;
      }

      if (isNaN(productId) || productId === 0) {
        alert('Please select a valid product');
        return;
      }

      const orderData: OrderDTO = {
        customer_id: customerId,
        product_id: productId,
        quantity: Number(formValue.quantity),
        status: formValue.status
      };

      if (this.isEditMode && this.editingOrderId !== null) {
        // Update existing order
        console.log('Updating order', this.editingOrderId, 'with data:', orderData);
        this.store.dispatch(updateOrder({ id: this.editingOrderId, order: orderData }));
      } else {
        // Create new order
        console.log('Creating order with data:', orderData);
        this.store.dispatch(createOrder({ order: orderData }));
      }

      this.toggleCreateForm();
    }
  }

  /**
   * Open edit form for an existing order
   */
  onUpdateOrder(id: number, orderResponse: OrderResponseDTO): void {
    console.log('Editing order:', id, orderResponse);

    // Find the customer and product IDs by matching names
    const customer = this.customers.find(c => c.name === orderResponse.customerName);
    const product = this.products.find(p => p.name === orderResponse.productName);

    if (!customer) {
      alert('Could not find customer data. Please reload the page.');
      return;
    }

    if (!product) {
      alert('Could not find product data. Please reload the page.');
      return;
    }

    // Set edit mode
    this.isEditMode = true;
    this.editingOrderId = id;
    this.showCreateForm = true;

    // Populate the form with order data
    this.orderForm.patchValue({
      customer_id: this.getCustomerId(customer),
      product_id: this.getProductId(product),
      quantity: orderResponse.quantity,
      status: orderResponse.status
    });
  }

  /**
   * Delete an order
   */
  onDeleteOrder(id: number): void {
    if (confirm('Are you sure you want to delete this order?')) {
      this.store.dispatch(deleteOrder({ id }));
    }
  }
}

