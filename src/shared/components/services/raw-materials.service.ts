import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import { RawMaterial } from '../../../core/models/approvisionnement.model';

@Injectable({
  providedIn: 'root'
})
export class RawMaterialsService {
  private apiUrl = `${environment.apiUrl}/rawMaterials`; // Updated to match backend

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {
    console.log('🔧 RawMaterialsService initialized with API URL:', this.apiUrl);
  }

  /**
   * GET /api/raw-materials - Get all raw materials
   */
  getAllRawMaterials(): Observable<RawMaterial[]> {
    console.log('📡 Fetching all raw materials from:', this.apiUrl);
    return this.http.get<RawMaterial[]>(this.apiUrl).pipe(
      tap(materials => console.log('✅ Raw materials received:', materials.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/raw-materials/{id} - Get raw material by ID
   */
  getRawMaterialById(id: number): Observable<RawMaterial> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Fetching raw material by ID:', id);
    return this.http.get<RawMaterial>(url).pipe(
      tap(material => console.log('✅ Raw material received:', material)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/raw-materials - Create new raw material
   */
  createRawMaterial(material: RawMaterial): Observable<RawMaterial> {
    console.log('📡 Creating new raw material:', material);
    return this.http.post<RawMaterial>(this.apiUrl, material, this.httpOptions).pipe(
      tap(created => console.log('✅ Raw material created:', created)),
      catchError(this.handleError)
    );
  }

  /**
   * PUT /api/raw-materials/{id} - Update existing raw material
   */
  updateRawMaterial(id: number, material: RawMaterial): Observable<RawMaterial> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Updating raw material:', id, material);
    return this.http.put<RawMaterial>(url, material, this.httpOptions).pipe(
      tap(updated => console.log('✅ Raw material updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/rawMaterials/{id} - Delete raw material
   */
  deleteRawMaterial(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Deleting raw material:', id);
    return this.http.delete<void>(url).pipe(
      tap(() => console.log('✅ Raw material deleted:', id)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/rawMaterials/filter/low-stock - Get materials with low stock
   */
  getLowStockMaterials(): Observable<RawMaterial[]> {
    const url = `${this.apiUrl}/filter/low-stock`;
    console.log('📡 Fetching low stock materials from:', url);
    return this.http.get<RawMaterial[]>(url).pipe(
      tap(materials => console.log('✅ Low stock materials received:', materials.length)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/rawMaterials/{idRawMaterial}/suppliers/{idSupplier} - Add supplier to material
   */
  addSupplierToMaterial(materialId: number, supplierId: number): Observable<string> {
    const url = `${this.apiUrl}/${materialId}/suppliers/${supplierId}`;
    console.log('📡 Adding supplier to material:', materialId, supplierId);
    return this.http.post(url, null, { responseType: 'text' }).pipe(
      tap(response => console.log('✅ Supplier added:', response)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/rawMaterials/{idRawMaterial}/suppliers/{idSupplier} - Remove supplier from material
   */
  removeSupplierFromMaterial(materialId: number, supplierId: number): Observable<string> {
    const url = `${this.apiUrl}/${materialId}/suppliers/${supplierId}`;
    console.log('📡 Removing supplier from material:', materialId, supplierId);
    return this.http.delete(url, { responseType: 'text' }).pipe(
      tap(response => console.log('✅ Supplier removed:', response)),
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
        `body was:`, error.error
      );

      // Try to extract backend error message
      const backendMessage = error.error?.message || error.error?.error;

      switch (error.status) {
        case 0:
          errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
          break;
        case 400:
          // Show backend message if available
          errorMessage = backendMessage || 'Requête invalide. Vérifiez les données envoyées.';
          if (backendMessage && backendMessage.includes('not authenticated')) {
            errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          }
          break;
        case 401:
          errorMessage = backendMessage || 'Non autorisé. Veuillez vous connecter.';
          break;
        case 403:
          errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires pour cette action.';
          break;
        case 404:
          errorMessage = 'Ressource non trouvée.';
          break;
        case 500:
          errorMessage = backendMessage || 'Erreur serveur. Veuillez réessayer plus tard.';
          break;
        default:
          errorMessage = backendMessage || `Erreur ${error.status}: ${error.message}`;
      }
    }

    return throwError(() => new Error(errorMessage));
  }
}

