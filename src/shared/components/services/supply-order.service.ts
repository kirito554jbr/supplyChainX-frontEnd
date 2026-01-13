import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import {
  SupplyOrderDTO,
  SupplyOrderRequest,
  SupplyOrderResponse,
  StatusSupply
} from '../../../core/models/approvisionnement.model';

@Injectable({
  providedIn: 'root'
})
export class SupplyOrderService {
  private apiUrl = `${environment.apiUrl}/supply-orders`;

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {
    console.log('🔧 SupplyOrderService initialized with API URL:', this.apiUrl);
  }

  /**
   * GET /api/supply-orders - Get all supply orders
   */
  getAllSupplyOrders(): Observable<SupplyOrderResponse[]> {
    console.log('📡 Fetching all supply orders from:', this.apiUrl);
    return this.http.get<SupplyOrderResponse[]>(this.apiUrl).pipe(
      tap(orders => console.log('✅ Supply orders received:', orders.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/supply-orders/{id} - Get supply order by ID
   */
  getSupplyOrderById(id: number): Observable<SupplyOrderDTO> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Fetching supply order by ID:', id);
    return this.http.get<SupplyOrderDTO>(url).pipe(
      tap(order => console.log('✅ Supply order received:', order)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/supply-orders - Create new supply order
   */
  createSupplyOrder(order: SupplyOrderRequest): Observable<SupplyOrderResponse> {
    console.log('📡 Creating new supply order:', order);
    return this.http.post<SupplyOrderResponse>(this.apiUrl, order, this.httpOptions).pipe(
      tap(created => console.log('✅ Supply order created:', created)),
      catchError(this.handleError)
    );
  }

  /**
   * PUT /api/supply-orders/{id} - Update existing supply order
   */
  updateSupplyOrder(id: number, order: SupplyOrderDTO): Observable<SupplyOrderDTO> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Updating supply order:', id, order);
    return this.http.put<SupplyOrderDTO>(url, order, this.httpOptions).pipe(
      tap(updated => console.log('✅ Supply order updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/supply-orders/{id} - Delete supply order
   */
  deleteSupplyOrder(id: number): Observable<string> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Deleting supply order:', id);
    return this.http.delete(url, { responseType: 'text' }).pipe(
      tap(() => console.log('✅ Supply order deleted:', id)),
      catchError(this.handleError)
    );
  }

  /**
   * PATCH /api/supply-orders/{id}/status - Update supply order status
   */
  updateStatus(id: number, status: StatusSupply): Observable<SupplyOrderResponse> {
    const url = `${this.apiUrl}/${id}/status?status=${status}`;
    console.log('📡 Updating supply order status:', id, status);
    return this.http.patch<SupplyOrderResponse>(url, null, this.httpOptions).pipe(
      tap(updated => console.log('✅ Supply order status updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * Error handler
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Une erreur est survenue';

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Erreur client: ${error.error.message}`;
      console.error('❌ Client Error:', error.error.message);
    } else {
      // Backend error
      console.error(
        `❌ Backend returned code ${error.status}, ` +
        `body was: ${JSON.stringify(error.error)}`
      );

      switch (error.status) {
        case 0:
          errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
          break;
        case 400:
          errorMessage = 'Requête invalide. Vérifiez les données envoyées.';
          break;
        case 401:
          errorMessage = 'Non autorisé. Veuillez vous connecter.';
          break;
        case 403:
          errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
          break;
        case 404:
          errorMessage = 'Ressource non trouvée.';
          break;
        case 500:
          errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
          break;
        default:
          errorMessage = `Erreur ${error.status}: ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}

