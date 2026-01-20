# 🚀 JWT Security Implementation Guide - Step by Step

## How to Implement JWT Authentication in Angular (From Scratch)

This guide shows you **exactly how to build JWT authentication** in an Angular application, step by step. Perfect for teaching someone or implementing it yourself.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Project Setup](#step-1-project-setup)
3. [Step 2: Create Environment Config](#step-2-create-environment-config)
4. [Step 3: Create User Models](#step-3-create-user-models)
5. [Step 4: Create Auth Service](#step-4-create-auth-service)
6. [Step 5: Create Login Component](#step-5-create-login-component)
7. [Step 6: Create HTTP Interceptor](#step-6-create-http-interceptor)
8. [Step 7: Create Auth Guard](#step-7-create-auth-guard)
9. [Step 8: Create Role Guard](#step-8-create-role-guard)
10. [Step 9: Configure Routes](#step-9-configure-routes)
11. [Step 10: Register Everything](#step-10-register-everything)
12. [Step 11: Test Your Implementation](#step-11-test-your-implementation)
13. [Bonus: Advanced Features](#bonus-advanced-features)

---

## Prerequisites

### What You Need:
- ✅ Angular 17+ installed
- ✅ Basic understanding of TypeScript
- ✅ Backend API with JWT (already provided)
- ✅ Backend running on `http://localhost:8080`

### Backend Endpoints Required:
```
POST /api/auth/login       → Returns JWT token
POST /api/auth/register    → Register new user (optional)
POST /api/auth/refresh     → Refresh token (optional)
```

---

## Step 1: Project Setup

### 1.1 Create Project Structure

First, let's organize our folders:

```bash
# Create folder structure
ng g module core --flat=false
ng g module shared --flat=false
ng g module features/auth --flat=false

# Or manually create folders:
src/
├── core/
│   ├── auth/
│   ├── guards/
│   ├── interceptors/
│   ├── models/
│   └── config/
├── shared/
│   └── components/
└── features/
    └── auth/
        └── login/
```

### 1.2 Why This Structure?
- **core/**: Core services used throughout app (auth, guards, interceptors)
- **shared/**: Reusable components, pipes, directives
- **features/**: Feature modules (login, dashboard, etc.)

---

## Step 2: Create Environment Config

### 2.1 Create Environment File

**File:** `src/core/config/environment.ts`

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',    // Your backend URL
  tokenStorageKey: 'access_token',        // Where to store JWT
  refreshTokenStorageKey: 'refresh_token' // For refresh tokens
};
```

### 2.2 Why?
- Centralized configuration
- Easy to change for different environments (dev, prod)
- No hardcoded URLs in services

---

## Step 3: Create User Models

### 3.1 Create Role Enum

**File:** `src/core/models/user.model.ts`

```typescript
// Define all possible user roles
export enum Role {
  ADMIN = 'ADMIN',
  GESTIONNAIRE_APPROVISIONNEMENT = 'GESTIONNAIRE_APPROVISIONNEMENT',
  RESPONSABLE_ACHATS = 'RESPONSABLE_ACHATS',
  SUPERVISEUR_LOGISTIQUE = 'SUPERVISEUR_LOGISTIQUE',
  CHEF_PRODUCTION = 'CHEF_PRODUCTION',
  PLANIFICATEUR = 'PLANIFICATEUR',
  SUPERVISEUR_PRODUCTION = 'SUPERVISEUR_PRODUCTION',
  GESTIONNAIRE_COMMERCIAL = 'GESTIONNAIRE_COMMERCIAL',
  RESPONSABLE_LOGISTIQUE = 'RESPONSABLE_LOGISTIQUE',
  SUPERVISEUR_LIVRAISONS = 'SUPERVISEUR_LIVRAISONS'
}

// User data structure for requests (login, register)
export interface UserRequestDTO {
  idUser?: number;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: Role;
}

// User data structure for responses (from backend)
export interface UserResponseDTO {
  idUser: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

// Login response structure
export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  role: Role;
  userId: number;
  firstName: string;
  lastName: string;
}
```

### 3.2 Why?
- Type safety in TypeScript
- Auto-completion in IDE
- Prevents typos in role names
- Must match backend exactly

---

## Step 4: Create Auth Service

This is the **heart** of authentication. It handles login, logout, token storage, and role checking.

### 4.1 Create Auth Service

**File:** `src/core/auth/auth.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../config/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /**
   * Step 4.1: Login Method
   * Sends credentials to backend and stores JWT token
   */
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, {
      email,
      password
    }).pipe(
      tap(response => {
        // Automatically save token after successful login
        if (response && response.accessToken) {
          this.saveToken(response.accessToken);
          
          // Save refresh token if provided
          if (response.refreshToken) {
            localStorage.setItem(
              environment.refreshTokenStorageKey, 
              response.refreshToken
            );
          }

          console.log('✅ Login successful, token saved');
        }
      })
    );
  }

  /**
   * Step 4.2: Register Method (Optional)
   */
  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, userData);
  }

  /**
   * Step 4.3: Save Token
   * Stores JWT in browser's localStorage
   */
  saveToken(token: string): void {
    localStorage.setItem(environment.tokenStorageKey, token);
  }

  /**
   * Step 4.4: Get Token
   * Retrieves JWT from localStorage
   */
  getToken(): string | null {
    return localStorage.getItem(environment.tokenStorageKey);
  }

  /**
   * Step 4.5: Check Authentication
   * Returns true if user is logged in
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Optional: Check if token is expired
    // return !this.isTokenExpired(token);
    
    return true;
  }

  /**
   * Step 4.6: Extract User Role from JWT
   * Decodes JWT payload to get user's role
   */
  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      // JWT structure: header.payload.signature
      // Split by '.' and decode the middle part (payload)
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      console.log('🔍 JWT Payload:', payload);

      // Try different property names (backends vary)
      const role = payload.role || 
                   payload.roles || 
                   payload.authorities || 
                   payload.authority || 
                   null;

      console.log('👤 User role:', role);
      return role;
    } catch (error) {
      console.error('❌ Error parsing JWT:', error);
      return null;
    }
  }

  /**
   * Step 4.7: Get User Info from JWT
   * Extract user details from token
   */
  getUserInfo(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        userId: payload.userId || payload.sub,
        email: payload.sub || payload.email,
        firstName: payload.firstName,
        lastName: payload.lastName,
        role: payload.role
      };
    } catch (error) {
      console.error('❌ Error parsing JWT:', error);
      return null;
    }
  }

  /**
   * Step 4.8: Check if User Has Role
   */
  hasRole(role: string): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  /**
   * Step 4.9: Check if User Has Any of Multiple Roles
   */
  hasAnyRole(roles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  /**
   * Step 4.10: Logout
   * Clear tokens and redirect to login
   */
  logout(): void {
    localStorage.removeItem(environment.tokenStorageKey);
    localStorage.removeItem(environment.refreshTokenStorageKey);
    console.log('👋 User logged out');
    this.router.navigate(['/login']);
  }

  /**
   * Step 4.11: Check if Token is Expired (Optional)
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp; // Unix timestamp
      const now = Math.floor(Date.now() / 1000);
      
      return now >= expiry;
    } catch (error) {
      return true; // If can't parse, assume expired
    }
  }

  /**
   * Step 4.12: Refresh Token (Optional)
   */
  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem(environment.refreshTokenStorageKey);
    
    return this.http.post<any>(`${this.apiUrl}/auth/refresh`, {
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
```

### 4.2 How JWT Decoding Works

```typescript
// Example JWT token:
"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJBRE1JTiJ9.signature"

// Split by '.'
const parts = token.split('.'); 
// parts[0] = header
// parts[1] = payload (what we want!)
// parts[2] = signature

// Decode base64
const payload = atob(parts[1]); // Decode from base64
const decoded = JSON.parse(payload); // Parse JSON

// Result:
{
  "sub": "admin@test.com",
  "role": "ADMIN",
  "userId": 1,
  "iat": 1768481293,
  "exp": 1768482193
}
```

---

## Step 5: Create Login Component

Now let's create the UI for login.

### 5.1 Generate Component

```bash
ng generate component features/auth/login
```

### 5.2 Login Component TypeScript

**File:** `src/features/auth/login/login.component.ts`

```typescript
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    // Initialize form with validation
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  /**
   * Step 5.1: Handle Login Submit
   */
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Please fill in all fields correctly';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response) => {
        console.log('✅ Login successful:', response);
        this.isLoading = false;
        
        // Redirect based on role or to home
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('❌ Login failed:', error);
        this.isLoading = false;
        
        // Show user-friendly error message
        if (error.status === 401) {
          this.errorMessage = 'Invalid email or password';
        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please try again.';
        } else {
          this.errorMessage = 'Login failed. Please try again.';
        }
      }
    });
  }

  /**
   * Step 5.2: Get form controls for easy access in template
   */
  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}
```

### 5.3 Login Component HTML

**File:** `src/features/auth/login/login.component.html`

```html
<div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
  <div class="max-w-md w-full space-y-8">
    <!-- Header -->
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Sign in to your account
      </h2>
    </div>

    <!-- Error Message -->
    <div *ngIf="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      {{ errorMessage }}
    </div>

    <!-- Login Form -->
    <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="mt-8 space-y-6">
      <!-- Email Field -->
      <div>
        <label for="email" class="block text-sm font-medium text-gray-700">
          Email address
        </label>
        <input
          id="email"
          type="email"
          formControlName="email"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="admin@test.com"
        />
        <div *ngIf="email?.invalid && email?.touched" class="text-red-600 text-sm mt-1">
          <span *ngIf="email?.errors?.['required']">Email is required</span>
          <span *ngIf="email?.errors?.['email']">Invalid email format</span>
        </div>
      </div>

      <!-- Password Field -->
      <div>
        <label for="password" class="block text-sm font-medium text-gray-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          formControlName="password"
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Enter password"
        />
        <div *ngIf="password?.invalid && password?.touched" class="text-red-600 text-sm mt-1">
          <span *ngIf="password?.errors?.['required']">Password is required</span>
          <span *ngIf="password?.errors?.['minlength']">Min 4 characters</span>
        </div>
      </div>

      <!-- Submit Button -->
      <div>
        <button
          type="submit"
          [disabled]="isLoading"
          class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          <span *ngIf="!isLoading">Sign in</span>
          <span *ngIf="isLoading">Signing in...</span>
        </button>
      </div>
    </form>
  </div>
</div>
```

### 5.4 Test Login Component

```bash
# Run your app
ng serve

# Navigate to http://localhost:4200/login
# Try logging in with test credentials
```

---

## Step 6: Create HTTP Interceptor

The interceptor **automatically adds** the JWT token to every HTTP request.

### 6.1 Create Interceptor

**File:** `src/core/interceptors/auth.interceptor.ts`

```typescript
import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Step 6: HTTP Interceptor
 * Automatically adds JWT token to every HTTP request
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Get token from AuthService
  const token = authService.getToken();

  // Log for debugging
  console.log('🔐 Interceptor - URL:', req.url);
  console.log('🔐 Interceptor - Has token:', !!token);

  // Clone request and add Authorization header if token exists
  let authReq = req;
  
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`  // Add JWT token
      }
    });
    console.log('✅ Authorization header added');
  } else {
    console.warn('⚠️ No token found, request sent without authentication');
  }

  // Send request and handle errors
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('❌ HTTP Error:', {
        status: error.status,
        message: error.message,
        url: error.url
      });

      // Handle authentication errors
      if (error.status === 401 || error.status === 403) {
        console.log('🔒 Authentication error, logging out');
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
```

### 6.2 How It Works

```
Before Interceptor:
GET /api/products
Headers: {}

↓ Interceptor runs ↓

After Interceptor:
GET /api/products
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9..."
}
```

### 6.3 Why This is Important

✅ **Automatic**: You don't have to manually add headers to every HTTP call  
✅ **Centralized**: All token logic in one place  
✅ **Error Handling**: Automatically logout on 401/403 errors  
✅ **DRY**: Don't repeat yourself

---

## Step 7: Create Auth Guard

Guards **protect routes** from unauthenticated users.

### 7.1 Create Auth Guard

**File:** `src/core/guards/auth.guard.ts`

```typescript
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Step 7: Auth Guard
 * Protects routes - only authenticated users can access
 * Usage: canActivate: [authGuard]
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('🛡️ Auth Guard - Checking authentication for:', state.url);

  // Check if user is authenticated
  if (authService.isAuthenticated()) {
    console.log('✅ User is authenticated, access granted');
    return true; // Allow access
  }

  // Not authenticated - redirect to login
  console.log('❌ User not authenticated, redirecting to login');
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url } // Save where they wanted to go
  });
  
  return false; // Block access
};
```

### 7.2 How It Works

```
User tries to access /admin/users
            ↓
    Auth Guard checks:
    isAuthenticated()?
         /        \
       YES        NO
        ↓          ↓
   Allow      Redirect
   access     to /login
```

---

## Step 8: Create Role Guard

Role Guard **checks if user has the right role** for a route.

### 8.1 Create Role Guard

**File:** `src/core/guards/role.guard.ts`

```typescript
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Role } from '../models/user.model';

/**
 * Step 8: Role Guard
 * Checks if user has required role to access route
 * Usage: canActivate: [roleGuard([Role.ADMIN, Role.MANAGER])]
 */
export const roleGuard = (allowedRoles: Role[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    console.log('🛡️ Role Guard - Checking role for:', state.url);

    // First check if authenticated
    if (!authService.isAuthenticated()) {
      console.log('❌ Not authenticated');
      router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    }

    // Get user's role
    const userRole = authService.getUserRole();

    console.log('👤 User role:', userRole);
    console.log('✅ Allowed roles:', allowedRoles);

    // Check if user has one of the allowed roles
    const hasAccess = allowedRoles.some(role =>
      role.toString().toUpperCase() === userRole?.toString().toUpperCase()
    );

    if (hasAccess) {
      console.log('✅ Access granted');
      return true;
    }

    // User doesn't have required role
    console.log('❌ Access denied, redirecting to unauthorized');
    router.navigate(['/unauthorized']);
    return false;
  };
};
```

### 8.2 How It Works

```
User (SUPERVISOR) tries to access /admin
            ↓
    Role Guard checks:
    1. Authenticated? ✓
    2. Role in [ADMIN]? ✗
            ↓
    Redirect to /unauthorized
```

---

## Step 9: Configure Routes

Now let's protect routes with our guards.

### 9.1 Create Routes Configuration

**File:** `src/app/app.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { authGuard } from '../core/guards/auth.guard';
import { roleGuard } from '../core/guards/role.guard';
import { Role } from '../core/models/user.model';

export const routes: Routes = [
  // ==========================================
  // PUBLIC ROUTES (No guards)
  // ==========================================
  {
    path: '',
    loadComponent: () => import('../shared/components/home/home.component')
      .then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('../features/auth/login/login.component')
      .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('../features/auth/register/register.component')
      .then(m => m.RegisterComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('../shared/components/unauthorized/unauthorized.component')
      .then(m => m.UnauthorizedComponent)
  },

  // ==========================================
  // PROTECTED ROUTES (Auth Guard)
  // Requires login only
  // ==========================================
  {
    path: 'dashboard',
    canActivate: [authGuard],  // ← Must be logged in
    loadComponent: () => import('../features/dashboard/dashboard.component')
      .then(m => m.DashboardComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],  // ← Must be logged in
    loadComponent: () => import('../features/profile/profile.component')
      .then(m => m.ProfileComponent)
  },

  // ==========================================
  // ROLE-PROTECTED ROUTES (Role Guard)
  // Requires login + specific role
  // ==========================================
  
  // ADMIN ONLY
  {
    path: 'admin',
    canActivate: [roleGuard([Role.ADMIN])],  // ← Only ADMIN
    children: [
      {
        path: 'users',
        loadComponent: () => import('../features/admin/users/user-list.component')
          .then(m => m.UserListComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('../features/admin/settings/settings.component')
          .then(m => m.SettingsComponent)
      }
    ]
  },

  // PRODUCTION (Multiple roles allowed)
  {
    path: 'production',
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.CHEF_PRODUCTION,
      Role.SUPERVISEUR_PRODUCTION,
      Role.PLANIFICATEUR
    ])],  // ← Multiple roles
    children: [
      {
        path: 'products',
        loadComponent: () => import('../features/production/products/products.component')
          .then(m => m.ProductsComponent)
      },
      {
        path: 'bom',
        canActivate: [roleGuard([
          Role.ADMIN,
          Role.CHEF_PRODUCTION,
          Role.PLANIFICATEUR
        ])],  // ← More restrictive
        loadComponent: () => import('../features/production/bom/bom.component')
          .then(m => m.BomComponent)
      }
    ]
  },

  // PROCUREMENT
  {
    path: 'procurement',
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.GESTIONNAIRE_APPROVISIONNEMENT,
      Role.SUPERVISEUR_LOGISTIQUE,
      Role.RESPONSABLE_ACHATS
    ])],
    children: [
      {
        path: 'suppliers',
        loadComponent: () => import('../features/procurement/suppliers/suppliers.component')
          .then(m => m.SuppliersComponent)
      },
      {
        path: 'raw-materials',
        loadComponent: () => import('../features/procurement/raw-materials/raw-materials.component')
          .then(m => m.RawMaterialsComponent)
      }
    ]
  },

  // ==========================================
  // FALLBACK
  // ==========================================
  {
    path: '**',
    redirectTo: ''
  }
];
```

### 9.2 Route Protection Levels

```
Level 1: Public Routes
├─ /login
├─ /register
└─ /home

Level 2: Authenticated Routes (authGuard)
├─ /dashboard
└─ /profile

Level 3: Role-Based Routes (roleGuard)
├─ /admin/* (ADMIN only)
├─ /production/* (Production roles)
└─ /procurement/* (Procurement roles)
```

---

## Step 10: Register Everything

Now we need to **register** the interceptor and import necessary modules.

### 10.1 Configure App

**File:** `src/app/app.config.ts`

```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from '../core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor])  // ← Register interceptor here!
    )
  ]
};
```

### 10.2 Why This Matters

✅ **provideHttpClient**: Enables HTTP requests  
✅ **withInterceptors([authInterceptor])**: Registers our interceptor  
✅ **provideRouter(routes)**: Sets up routing with guards

---

## Step 11: Test Your Implementation

### 11.1 Testing Checklist

#### Test 1: Login Flow
```bash
1. Navigate to http://localhost:4200/login
2. Enter credentials: admin@test.com / 0000
3. Click "Sign in"
4. Check browser console:
   ✅ "Login successful"
   ✅ Token saved in localStorage
5. Check browser DevTools → Application → Local Storage:
   ✅ access_token should exist
```

#### Test 2: Token in Requests
```bash
1. Login successfully
2. Open DevTools → Network tab
3. Navigate to any page that calls API
4. Click on any API request
5. Check Request Headers:
   ✅ Authorization: Bearer eyJhbGci...
```

#### Test 3: Auth Guard
```bash
1. Clear localStorage (logout)
2. Try to access /dashboard
3. Expected: Redirected to /login
4. Login again
5. Try to access /dashboard
6. Expected: Access granted
```

#### Test 4: Role Guard
```bash
1. Login as SUPERVISEUR_PRODUCTION
2. Try to access /production
3. Expected: ✅ Access granted
4. Try to access /admin
5. Expected: ❌ Redirected to /unauthorized
```

### 11.2 Debug Commands

Open browser console and run:

```javascript
// Check if token exists
localStorage.getItem('access_token')

// Decode token to see payload
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token payload:', payload);

// Check user role
// (Inject AuthService in component and call)
authService.getUserRole()

// Manual logout
localStorage.clear()
```

---

## Bonus: Advanced Features

### Bonus 1: Show User Info in Navbar

**File:** `src/shared/components/navbar/navbar.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="bg-white shadow">
      <div class="container mx-auto px-4 py-3 flex justify-between items-center">
        <div class="text-xl font-bold">Supply Chain App</div>
        
        <div *ngIf="isAuthenticated()" class="flex items-center space-x-4">
          <!-- User Info -->
          <div class="flex items-center space-x-2">
            <!-- Avatar with initials -->
            <div class="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold">
              {{ getInitials() }}
            </div>
            <span class="text-gray-700">{{ getUserFullName() }}</span>
            <span class="text-sm text-gray-500">({{ getUserRole() }})</span>
          </div>
          
          <!-- Logout Button -->
          <button 
            (click)="logout()" 
            class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div *ngIf="!isAuthenticated()">
          <a routerLink="/login" class="text-indigo-600 hover:text-indigo-800">
            Login
          </a>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  getUserFullName(): string {
    const userInfo = this.authService.getUserInfo();
    return userInfo ? `${userInfo.firstName} ${userInfo.lastName}` : '';
  }

  getUserRole(): string {
    return this.authService.getUserRole() || '';
  }

  getInitials(): string {
    const userInfo = this.authService.getUserInfo();
    if (!userInfo) return '?';
    
    const firstInitial = userInfo.firstName?.charAt(0) || '';
    const lastInitial = userInfo.lastName?.charAt(0) || '';
    return (firstInitial + lastInitial).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
  }
}
```

### Bonus 2: Auto-Redirect After Login

**File:** `src/features/auth/login/login.component.ts`

```typescript
// In onSubmit method, after successful login:
onSubmit(): void {
  // ... existing code ...
  
  this.authService.login(email, password).subscribe({
    next: (response) => {
      // Get return URL from query params
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      
      // Redirect based on role or to return URL
      const userRole = this.authService.getUserRole();
      
      if (returnUrl !== '/') {
        this.router.navigateByUrl(returnUrl);
      } else {
        // Default redirects based on role
        switch (userRole) {
          case 'ADMIN':
            this.router.navigate(['/admin']);
            break;
          case 'CHEF_PRODUCTION':
            this.router.navigate(['/production']);
            break;
          case 'GESTIONNAIRE_APPROVISIONNEMENT':
            this.router.navigate(['/procurement']);
            break;
          default:
            this.router.navigate(['/dashboard']);
        }
      }
    }
  });
}
```

### Bonus 3: Token Refresh Before Expiration

**File:** `src/core/auth/auth.service.ts`

```typescript
// Add to AuthService
import { interval, switchMap } from 'rxjs';

startTokenRefresh(): void {
  // Refresh token every 14 minutes (before 15-min expiration)
  interval(14 * 60 * 1000).pipe(
    switchMap(() => this.refreshToken())
  ).subscribe({
    next: () => console.log('✅ Token refreshed'),
    error: (error) => {
      console.error('❌ Token refresh failed', error);
      this.logout();
    }
  });
}

// Call in app.component.ts ngOnInit:
// if (this.authService.isAuthenticated()) {
//   this.authService.startTokenRefresh();
// }
```

### Bonus 4: Loading Indicator During Login

**File:** `src/features/auth/login/login.component.html`

```html
<!-- Add loading spinner -->
<div *ngIf="isLoading" class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
  <div class="bg-white p-6 rounded-lg shadow-xl">
    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
    <p class="mt-4 text-gray-700">Signing in...</p>
  </div>
</div>
```

---

## Summary: What We Built

### Core Components:
1. ✅ **Environment Config** - Centralized configuration
2. ✅ **User Models** - TypeScript interfaces and enums
3. ✅ **Auth Service** - Login, logout, token management
4. ✅ **Login Component** - User interface
5. ✅ **HTTP Interceptor** - Automatic token injection
6. ✅ **Auth Guard** - Protect routes (authentication)
7. ✅ **Role Guard** - Protect routes (authorization)
8. ✅ **Routes Configuration** - Apply guards
9. ✅ **App Configuration** - Register interceptor

### Security Flow:
```
1. User logs in → AuthService
2. Backend returns JWT → Stored in localStorage
3. User navigates → Guards check auth/role
4. HTTP request made → Interceptor adds token
5. Backend validates → Returns data
6. Token expires → Interceptor catches 401 → Logout
```

---

## Next Steps

### For Learning:
- Practice by creating a demo app
- Try different roles and test access
- Experiment with token expiration
- Add more guards for specific permissions

### For Production:
- [ ] Add HTTPS in production
- [ ] Implement token refresh
- [ ] Add "Remember Me" functionality
- [ ] Implement password reset
- [ ] Add 2FA (Two-Factor Authentication)
- [ ] Add logging and monitoring
- [ ] Implement rate limiting

---

## Quick Reference Card

```typescript
// Login
authService.login(email, password).subscribe()

// Check auth
authService.isAuthenticated()

// Get role
authService.getUserRole()

// Logout
authService.logout()

// In routes
canActivate: [authGuard]
canActivate: [roleGuard([Role.ADMIN])]

// Debug token
const token = localStorage.getItem('access_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload);
```

---

**You now have a complete JWT authentication system! 🎉**

Start with Step 1 and work your way through. Each step builds on the previous one.

