import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import { Supplier } from '../../../core/models/approvisionnement.model';

@Injectable({
  providedIn: 'root'
})
export class SuppliersService {
  private apiUrl = `${environment.apiUrl}/suppliers`;

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {
    console.log('🔧 SuppliersService initialized with API URL:', this.apiUrl);
  }

  /**
   * GET /api/suppliers - Get all suppliers
   */
  getAllSuppliers(): Observable<Supplier[]> {
    console.log('📡 Fetching all suppliers from:', this.apiUrl);
    return this.http.get<Supplier[]>(this.apiUrl).pipe(
      tap(suppliers => console.log('✅ Suppliers received:', suppliers.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/suppliers/{id} - Get supplier by ID
   */
  getSupplierById(id: number): Observable<Supplier> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Fetching supplier by ID:', id);
    return this.http.get<Supplier>(url).pipe(
      tap(supplier => console.log('✅ Supplier received:', supplier)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/suppliers/by-name/{name} - Find supplier by name
   */
  getSupplierByName(name: string): Observable<Supplier> {
    const url = `${this.apiUrl}/by-name/${name}`;
    console.log('📡 Fetching supplier by name:', name);
    return this.http.get<Supplier>(url).pipe(
      tap(supplier => console.log('✅ Supplier found:', supplier)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/suppliers - Create new supplier
   */
  createSupplier(supplier: Supplier): Observable<Supplier> {
    console.log('📡 Creating new supplier:', supplier);
    return this.http.post<Supplier>(this.apiUrl, supplier, this.httpOptions).pipe(
      tap(created => console.log('✅ Supplier created:', created)),
      catchError(this.handleError)
    );
  }

  /**
   * PUT /api/suppliers/{id} - Update existing supplier
   */
  updateSupplier(id: number, supplier: Supplier): Observable<Supplier> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Updating supplier:', id, supplier);
    return this.http.put<Supplier>(url, supplier, this.httpOptions).pipe(
      tap(updated => console.log('✅ Supplier updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/suppliers/{id} - Delete supplier
   */
  deleteSupplier(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Deleting supplier:', id);
    return this.http.delete<void>(url).pipe(
      tap(() => console.log('✅ Supplier deleted:', id)),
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
