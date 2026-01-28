import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderDTO, OrderResponseDTO } from '../../../../core/models/delivery.model';
import { environment } from '../../../../core/config/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient) {}

  /**
   * Get all orders
   * GET /api/orders
   */
  getOrders(): Observable<OrderResponseDTO[]> {
    return this.http.get<OrderResponseDTO[]>(this.apiUrl);
  }

  /**
   * Get order by ID
   * GET /api/orders/{id}
   */
  getOrderById(id: number): Observable<OrderResponseDTO> {
    return this.http.get<OrderResponseDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new order
   * POST /api/orders
   */
  createOrder(order: OrderDTO): Observable<OrderResponseDTO> {
    return this.http.post<OrderResponseDTO>(this.apiUrl, order);
  }

  /**
   * Update existing order
   * PUT /api/orders/{id}
   */
  updateOrder(id: number, order: OrderDTO): Observable<OrderResponseDTO> {
    return this.http.put<OrderResponseDTO>(`${this.apiUrl}/${id}`, order);
  }

  /**
   * Delete order
   * DELETE /api/orders/{id}
   */
  deleteOrder(id: number): Observable<string> {
    return this.http.delete<string>(`${this.apiUrl}/${id}`);
  }
}

