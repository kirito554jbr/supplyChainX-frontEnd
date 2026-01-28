import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CustomerDTO } from '../../../../core/models/delivery.model';
import { environment } from '../../../../core/config/environment';
import { CUSTOMERS_API } from '../../../../api/customer.api';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  /**
   * Get all customers
   * GET /api/customers
   */
  getCustomers(): Observable<CustomerDTO[]> {
    return this.http.get<CustomerDTO[]>(`${this.apiUrl}${CUSTOMERS_API.GET_ALL}`);
  }

  /**
   * Get customer by ID
   * GET /api/customers/{id}
   */
  getCustomerById(id: number): Observable<CustomerDTO> {
    return this.http.get<CustomerDTO>(`${this.apiUrl}${CUSTOMERS_API.GET_BY_ID(id)}`);
  }

  /**
   * Create new customer
   * POST /api/customers
   */
  createCustomer(customer: CustomerDTO): Observable<CustomerDTO> {
    return this.http.post<CustomerDTO>(`${this.apiUrl}${CUSTOMERS_API.CREATE}`, customer);
  }

  /**
   * Update existing customer
   * PUT /api/customers/{id}
   */
  updateCustomer(id: number, customer: CustomerDTO): Observable<CustomerDTO> {
    return this.http.put<CustomerDTO>(`${this.apiUrl}${CUSTOMERS_API.UPDATE(id)}`, customer);
  }

  /**
   * Delete customer
   * DELETE /api/customers/{id}
   */
  deleteCustomer(id: number): Observable<string> {
    return this.http.delete<string>(`${this.apiUrl}${CUSTOMERS_API.DELETE(id)}`);
  }
}

