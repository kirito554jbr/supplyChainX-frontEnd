import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../core/config/environment';
import { AuthApi } from '../../../api/auth.api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}${AuthApi.BASE}`;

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
          // Optionally save refresh token
          if (response.refreshToken) {
            localStorage.setItem(environment.refreshTokenStorageKey, response.refreshToken);
          }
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
   * Optional: Refresh access token
   * @returns Observable with new token
   */
  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem(environment.refreshTokenStorageKey);
    return this.http.post<any>(`${this.apiUrl}${AuthApi.REFRESH}`, {
      refreshToken
    }).pipe(
      tap(response => {
        if (response && response.accessToken) {
          this.saveToken(response.accessToken);
        }
      })
    );
  }
}
