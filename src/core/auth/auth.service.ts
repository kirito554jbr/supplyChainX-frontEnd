import { Injectable } from '@angular/core';
import { environment } from '../config/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  getToken(): string | null {
    return localStorage.getItem(environment.tokenStorageKey);
  }

  setToken(token: string): void {
    localStorage.setItem(environment.tokenStorageKey, token);
  }

  removeToken(): void {
    localStorage.removeItem(environment.tokenStorageKey);
    localStorage.removeItem(environment.refreshTokenStorageKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

