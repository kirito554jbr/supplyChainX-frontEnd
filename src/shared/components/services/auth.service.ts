import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subscription, timer, throwError } from 'rxjs';
import { tap, switchMap, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../core/config/environment';
import { AuthApi } from '../../../api/auth.api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}${AuthApi.BASE}`;
  private refreshSubscription?: Subscription;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /**
   * Login user with credentials
   * @param email - User's email address
   * @param password - User's password
   * @returns Observable with JWT token response
   */
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}${AuthApi.LOGIN}`, {
      email,
      password
    }).pipe(
      tap(response => {
        // Automatically save token after successful login
        if (response && response.accessToken) {
          this.saveToken(response.accessToken);
          // save refresh token
          if (response.refreshToken) {
            localStorage.setItem(environment.refreshTokenStorageKey, response.refreshToken);
          }

          // Start automatic token refresh
          console.log('✅ Login successful, starting automatic token refresh');
          this.startTokenRefresh();
        }
      })
    );
  }

  /**
   * Register new user
   * @param userData - User registration data
   * @returns Observable with registration response
   */
  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}${AuthApi.REGISTER}`, userData);
  }

  /**
   * Save JWT token to localStorage
   * @param token - JWT access token
   */
  saveToken(token: string): void {
    localStorage.setItem(environment.tokenStorageKey, token);
  }

  /**
   * Get JWT token from localStorage
   * @returns JWT token or null
   */
  getToken(): string | null {
    return localStorage.getItem(environment.tokenStorageKey);
  }

  /**
   * Logout user and clear tokens
   */
  logout(): void {
    // Stop automatic token refresh
    this.stopTokenRefresh();

    localStorage.removeItem(environment.tokenStorageKey);
    localStorage.removeItem(environment.refreshTokenStorageKey);
    this.router.navigate(['/login']);
  }

  /**
   * Get user role from JWT token
   * @returns User role or null
   */
  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('JWT Payload:', payload);

      // Try different possible property names for role
      const role = payload.role ||
                   payload.roles ||
                   payload.authorities ||
                   payload.authority ||
                   (Array.isArray(payload.authorities) ? payload.authorities[0] : null) ||
                   null;

      console.log('Extracted role:', role);
      return role;
    } catch (e) {
      console.error('Error parsing JWT token:', e);
      return null;
    }
  }

  /**
   * Check if user has specific role
   * @param role - Role to check
   * @returns true if user has the role
   */
  hasRole(role: string): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  /**
   * Check if user has any of the specified roles
   * @param roles - Array of roles to check
   * @returns true if user has at least one role
   */
  hasAnyRole(roles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  /**
   * Check if user is authenticated
   * @returns true if token exists
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Optional: Add token expiration check
    // return !this.isTokenExpired(token);
    return true;
  }

  /**
   * Optional: Check if JWT token is expired
   * @param token - JWT token
   * @returns true if expired
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      return (Math.floor((new Date).getTime() / 1000)) >= expiry;
    } catch (e) {
      return true;
    }
  }

  /**
   * Refresh access token using refresh token
   * @returns Observable with new token
   */
  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem(environment.refreshTokenStorageKey);

    if (!refreshToken) {
      console.error('❌ No refresh token available');
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<any>(`${this.apiUrl}${AuthApi.REFRESH}`, {
      refreshToken
    }).pipe(
      tap(response => {
        if (response && response.accessToken) {
          this.saveToken(response.accessToken);
          console.log('✅ New access token saved');

          // If backend also returns new refresh token (token rotation)
          if (response.refreshToken) {
            localStorage.setItem(environment.refreshTokenStorageKey, response.refreshToken);
            console.log('✅ New refresh token saved (token rotation)');
          }

          // Restart automatic token refresh with new token
          this.startTokenRefresh();
        }
      })
    );
  }

  /**
   * Start automatic token refresh before expiration
   * Refreshes token 1 minute before it expires
   */
  startTokenRefresh(): void {
    // Stop any existing refresh timer
    this.stopTokenRefresh();

    const token = this.getToken();
    if (!token) {
      console.warn('⚠️ No token available for auto-refresh');
      return;
    }

    try {
      // Decode token to get expiration time
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convert to milliseconds
      const now = Date.now();
      const timeUntilExpiry = exp - now;

      // Refresh 1 minute (60000ms) before expiration
      // If token expires in less than 1 minute, refresh immediately
      const refreshTime = Math.max(0, timeUntilExpiry - 60000);

      console.log(`⏰ Token will be refreshed in ${Math.floor(refreshTime / 1000)} seconds`);
      console.log(`📅 Token expires at: ${new Date(exp).toLocaleString()}`);

      // Schedule automatic refresh
      this.refreshSubscription = timer(refreshTime).pipe(
        take(1),
        switchMap(() => {
          console.log('🔄 Proactive token refresh triggered');
          return this.refreshToken();
        })
      ).subscribe({
        next: () => {
          console.log('✅ Proactive token refresh successful');
          // startTokenRefresh is already called in refreshToken's tap
        },
        error: (error) => {
          console.error('❌ Proactive token refresh failed:', error);
          this.logout();
        }
      });
    } catch (error) {
      console.error('❌ Error parsing token for refresh schedule:', error);
    }
  }

  /**
   * Stop automatic token refresh
   */
  stopTokenRefresh(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
      this.refreshSubscription = undefined;
      console.log('⏹️ Automatic token refresh stopped');
    }
  }
}
