import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../core/config/environment';
import { Bom } from '../../../core/models/production.module';
import { BOM_API } from '../../../api/bom.api';

@Injectable({
  providedIn: 'root'
})
export class BomService {
  private apiUrl = `${environment.apiUrl}${BOM_API.BASE}`;

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {
    console.log('🔧 BomService initialized with API URL:', this.apiUrl);
  }

  /**
   * GET /api/boms - Get all BOMs
   */
  getAllBOMs(): Observable<Bom[]> {
    console.log('📡 Fetching all BOMs from:', this.apiUrl);
    return this.http.get<Bom[]>(this.apiUrl).pipe(
      tap(boms => console.log('✅ BOMs received:', boms.length)),
      catchError(this.handleError)
    );
  }

  /**
   * GET /api/boms/{id} - Get BOM by ID
   */
  getBOMById(id: number): Observable<Bom> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Fetching BOM by ID:', id);
    return this.http.get<Bom>(url).pipe(
      tap(bom => console.log('✅ BOM received:', bom)),
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/boms - Create new BOM
   */
  createBOM(bom: Bom): Observable<Bom> {
    console.log('📡 Creating new BOM:', bom);
    return this.http.post<Bom>(this.apiUrl, bom, this.httpOptions).pipe(
      tap(created => console.log('✅ BOM created:', created)),
      catchError(this.handleError)
    );
  }

  /**
   * PUT /api/boms/{id} - Update BOM
   */
  updateBOM(id: number, bom: Bom): Observable<Bom> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Updating BOM:', id, bom);
    return this.http.put<Bom>(url, bom, this.httpOptions).pipe(
      tap(updated => console.log('✅ BOM updated:', updated)),
      catchError(this.handleError)
    );
  }

  /**
   * DELETE /api/boms/{id} - Delete BOM
   */
  deleteBOM(id: number): Observable<string> {
    const url = `${this.apiUrl}/${id}`;
    console.log('📡 Deleting BOM:', id);
    return this.http.delete<string>(url).pipe(
      tap(() => console.log('✅ BOM deleted:', id)),
      catchError(this.handleError)
    );
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Backend error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error?.message) {
        errorMessage = error.error.message;
      }
    }

    console.error('❌ BOM Service Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}

