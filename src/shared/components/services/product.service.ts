import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import { Product, ProductResponseDTO } from '../../../core/models/production.module';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {
    console.log('🔧 ProductService initialized with API URL:', this.apiUrl);
  }

  /**
   * GET /api/products - Get all products
   */
  getAllProducts(): Observable<ProductResponseDTO[]> {
    console.log('📡 Fetching all products from:', this.apiUrl);
    return this.http.get<ProductResponseDTO[]>(this.apiUrl).pipe(
      tap(products => console.log('✅ Products received:', products.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/products/{id} - Get product by ID
   */
  getProductById(id: number): Observable<ProductResponseDTO> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Fetching product by ID:', id);
    return this.http.get<ProductResponseDTO>(url).pipe(
      tap(product => console.log('✅ Product received:', product)),
      catchError(this.handleError)
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error?.message) {
        errorMessage = error.error.message;
      }
    }

    console.error('❌ Product Service Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}

