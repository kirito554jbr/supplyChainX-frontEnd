import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { OrderListComponent } from '../order-list/order-list.component';
import { CustomerListComponent } from '../customer-list/customer-list.component';
import {selectOrdersByStatus, selectOrdersCountByStatus, selectTotalOrdersCount} from '../../store';

@Component({
  selector: 'app-delivery-dashboard',
  standalone: true,
  imports: [CommonModule, OrderListComponent, CustomerListComponent],
  templateUrl: './delivery-dashboard.component.html',
  styleUrls: ['./delivery-dashboard.component.css']
})

export class DeliveryDashboardComponent implements OnInit {

// export class DeliveryDashboardComponent implements OnInit {
  totalOrders$: Observable<number>;
  totaleOredersEnPreparation$: Observable<number>;
  totaleOrdersEnRoute$: Observable<number>;
  totaleOrdersLivree$: Observable<number>;

  // Active tab tracking
  activeTab: 'orders' | 'customers' = 'orders';

  constructor(private store: Store) {
    this.totalOrders$ = this.store.select(selectTotalOrdersCount);
    this.totaleOredersEnPreparation$ = this.store.select(selectOrdersCountByStatus('EN_PREPARATION'));
    this.totaleOrdersEnRoute$ = this.store.select(selectOrdersCountByStatus('EN_ROUTE'));
    this.totaleOrdersLivree$ = this.store.select(selectOrdersCountByStatus('LIVREE'));
  }

  ngOnInit(): void {

    // Dashboard initialization logic
  }
}






