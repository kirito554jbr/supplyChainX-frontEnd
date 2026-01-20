import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import { ProductDTO, ProductResponseDTO } from '../../../core/models/production.module';
import { PRODUCTS_API } from '../../../api/product.api';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}`;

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
  getAllProducts(): Observable<ProductDTO[]> {
    const url = `${this.apiUrl}${PRODUCTS_API.GET_ALL}`;
    console.log('📡 Fetching all products from:', url);
    return this.http.get<ProductDTO[]>(url).pipe(
      tap(products => console.log('✅ Products received:', products.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/products/{id} - Get product by ID
   */
  getProductById(id: number): Observable<ProductDTO> {
    const url = `${this.apiUrl}${PRODUCTS_API.GET_BY_ID(id)}`;
    console.log('📡 Fetching product by ID:', id);
    return this.http.get<ProductDTO>(url).pipe(
      tap(product => console.log('✅ Product received:', product)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/products - Create a new product
   */
  createProduct(product: ProductDTO): Observable<ProductResponseDTO> {
    const url = `${this.apiUrl}${PRODUCTS_API.CREATE}`;
    console.log('📡 Creating product:', product);
    return this.http.post<ProductResponseDTO>(url, product, this.httpOptions).pipe(
      tap(created => console.log('✅ Product created:', created)),
      catchError(this.handleError)
    );
  }

  /**
   * PUT /api/products/{id} - Update an existing product
   */
  updateProduct(id: number, product: ProductDTO): Observable<ProductResponseDTO> {
    const url = `${this.apiUrl}${PRODUCTS_API.UPDATE(id)}`;
    console.log('📡 Updating product:', id, product);
    return this.http.put<ProductResponseDTO>(url, product, this.httpOptions).pipe(
      tap(updated => console.log('✅ Product updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/products/{id} - Delete a product
   */
  deleteProduct(id: number): Observable<string> {
    const url = `${this.apiUrl}${PRODUCTS_API.DELETE(id)}`;
    console.log('📡 Deleting product:', id);
    return this.http.delete<string>(url).pipe(
      tap(() => console.log('✅ Product deleted:', id)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/products/search?name={name} - Search products by name
   */
  searchProducts(name: string): Observable<ProductResponseDTO[]> {
    const url = `${this.apiUrl}${PRODUCTS_API.SEARCH(name)}`;
    console.log('📡 Searching products by name:', name);
    return this.http.get<ProductResponseDTO[]>(url).pipe(
      tap(products => console.log('✅ Products found:', products.length)),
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

