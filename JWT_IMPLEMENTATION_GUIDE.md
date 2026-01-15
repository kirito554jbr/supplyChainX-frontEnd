# JWT Security Implementation Guide for Angular + Spring Boot

This guide provides step-by-step instructions for implementing JWT (JSON Web Token) authentication in your Angular application that connects to a Spring Boot backend.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [Step-by-Step Implementation](#step-by-step-implementation)
- [Testing the Implementation](#testing-the-implementation)
- [Troubleshooting](#troubleshooting)
- [Security Best Practices](#security-best-practices)

---

## Prerequisites

Before implementing JWT security, ensure:
- ✅ Your Spring Boot backend is configured with JWT authentication
- ✅ Backend exposes authentication endpoints (login, register, refresh token)
- ✅ Backend returns JWT tokens in the response
- ✅ Angular CLI is installed (`npm install -g @angular/cli`)
- ✅ Project dependencies are installed (`npm install`)

---

## Architecture Overview

### JWT Flow
```
1. User enters credentials → Login Component
2. Login Component → Auth Service → Backend API
3. Backend validates credentials → Returns JWT token
4. Auth Service stores token in localStorage
5. HTTP Interceptor adds token to all API requests
6. Auth Guard protects routes requiring authentication
7. If token expires (401/403) → Logout and redirect to login
```

### Project Structure
```
src/
├── api/
│   └── auth.api.ts              # API endpoint constants
├── core/
│   ├── config/
│   │   └── environment.ts       # Environment configuration
│   ├── guards/
│   │   └── auth.guard.ts        # Route protection
│   └── interceptors/
│       └── auth.interceptor.ts  # JWT token injection
├── shared/
│   └── components/
│       └── services/
│           └── auth.service.ts  # Authentication logic
└── features/
    └── auth/
        └── login/
            └── login.component.ts # Login UI
```

---

## Step-by-Step Implementation

### Step 1: Configure Environment Variables

**File:** `src/core/config/environment.ts`

Update your backend API URL and token storage keys:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api', // Your Spring Boot backend URL
  tokenStorageKey: 'access_token',     // Key for storing JWT in localStorage
  refreshTokenStorageKey: 'refresh_token' // Key for refresh token (optional)
};
```

**Actions:**
- Update `apiUrl` to match your Spring Boot server
- Customize storage key names if needed

---

### Step 2: Define API Endpoints

**File:** `src/api/auth.api.ts`

Define all authentication-related endpoints:

```typescript
export const AuthApi = {
  BASE: '/auth',           // Base path for auth endpoints
  LOGIN: '/login',         // POST: Login endpoint
  REGISTER: '/register',   // POST: Register new user
  LOGOUT: '/logout',       // POST: Logout endpoint
  REFRESH: '/refresh',     // POST: Refresh token endpoint
  VALIDATE: '/validate'    // GET: Validate current token
}
```

**Actions:**
- Match these paths with your Spring Boot `@RestController` mappings
- Example: If your backend uses `/api/auth/login`, the full URL will be `http://localhost:8080/api/auth/login`

---

### Step 3: Create Authentication Service

**File:** `src/shared/components/services/auth.service.ts`

This service handles all authentication operations:

```typescript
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
   * @param username - User's username or email
   * @param password - User's password
   * @returns Observable with JWT token response
   */
  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}${AuthApi.LOGIN}`, {
      username,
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
```

**Actions:**
- Copy this service to your project
- Adjust the response structure to match your Spring Boot JWT response
  - If your backend returns `{token: "..."}` instead of `{accessToken: "..."}`, update accordingly
- Implement optional methods like `refreshToken()` if your backend supports it

---

### Step 4: Create HTTP Interceptor

**File:** `src/core/interceptors/auth.interceptor.ts`

The interceptor automatically adds JWT token to all HTTP requests:

#### Option A: Functional Interceptor (Angular 15+, Recommended)

```typescript
import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/components/services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getToken();

  // Clone request and add Authorization header if token exists
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}` // Standard JWT format
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle authentication errors
      if (error.status === 401 || error.status === 403) {
        // Token expired or invalid
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
```

#### Option B: Class-Based Interceptor (Angular < 15 or your current approach)

**Your current file already has this structure.** Keep it as is, but ensure it's properly registered in `app.config.ts`.

**Actions:**
- Choose Option A (modern functional approach) or keep Option B (your current class-based approach)
- If your Spring Boot backend expects a different header format (e.g., `X-Auth-Token`), update the header name
- Handle different error status codes if needed (e.g., 403 for forbidden)

---

### Step 5: Register Interceptor in App Configuration

**File:** `src/app/app.config.ts`

#### For Functional Interceptor (Option A):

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
      withInterceptors([authInterceptor]) // Register functional interceptor
    )
  ]
};
```

#### For Class-Based Interceptor (Option B):

```typescript
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { routes } from './app.routes';
import { JwtInterceptor } from '../core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    }
  ]
};
```

**Actions:**
- Update `app.config.ts` based on which interceptor option you chose
- Ensure `provideHttpClient` is configured correctly

---

### Step 6: Create Auth Guard

**File:** `src/core/guards/auth.guard.ts`

The guard protects routes that require authentication:

```typescript
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../shared/components/services/auth.service';

/**
 * Auth Guard - Protects routes from unauthorized access
 * Usage: Add to route configuration with canActivate: [authGuard]
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true; // Allow access
  }

  // Redirect to login page with return URL
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url }
  });
  return false;
};
```

**Actions:**
- Create this file in `src/core/guards/`
- This guard will redirect unauthenticated users to `/login`
- Optionally stores the intended URL to redirect back after login

---

### Step 7: Create Login Component

**File:** `src/features/auth/login/login.component.ts`

```typescript
import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/components/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  returnUrl: string = '/'; // Default redirect after login

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Get return URL from route parameters or default to '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  login(): void {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter username and password';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.username, this.password)
      .subscribe({
        next: (response) => {
          console.log('Login successful', response);
          // Navigate to return URL or dashboard
          this.router.navigate([this.returnUrl]);
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Login error', err);
          
          if (err.status === 401) {
            this.errorMessage = 'Invalid username or password';
          } else if (err.status === 0) {
            this.errorMessage = 'Cannot connect to server. Please check if the backend is running.';
          } else {
            this.errorMessage = 'An error occurred. Please try again.';
          }
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }
}
```

**File:** `src/features/auth/login/login.component.html`

```html
<div class="login-container">
  <div class="login-card">
    <h2>Login</h2>
    
    <form (ngSubmit)="login()" #loginForm="ngForm">
      <div class="form-group">
        <label for="username">Username</label>
        <input
          type="text"
          id="username"
          name="username"
          [(ngModel)]="username"
          required
          placeholder="Enter your username"
          [disabled]="isLoading"
        />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          [(ngModel)]="password"
          required
          placeholder="Enter your password"
          [disabled]="isLoading"
        />
      </div>

      <div *ngIf="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <button
        type="submit"
        [disabled]="isLoading || !loginForm.form.valid"
        class="btn-login"
      >
        <span *ngIf="!isLoading">Login</span>
        <span *ngIf="isLoading">Logging in...</span>
      </button>
    </form>
  </div>
</div>
```

**Actions:**
- Update the component to match your UI requirements
- Add FormsModule import for template-driven forms or use ReactiveFormsModule
- Customize error messages and validation

---

### Step 8: Configure Routes with Auth Guard

**File:** `src/app/app.routes.ts`

Add login route and protect other routes:

```typescript
import { Routes } from '@angular/router';
import { HomeComponent } from '../shared/components/home/home.component';
import { ProductsComponent } from '../shared/components/products/products.component';
import { LoginComponent } from '../features/auth/login/login.component';
import { authGuard } from '../core/guards/auth.guard';

export const routes: Routes = [
  // Public routes (no auth required)
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  
  // Protected routes (auth required)
  {
    path: 'products',
    component: ProductsComponent,
    canActivate: [authGuard] // Add guard to protect route
  },
  {
    path: 'procurement',
    canActivate: [authGuard], // Protect parent route
    loadComponent: () => import('../features/procurement/procurement-dashboard.component')
      .then(m => m.ProcurementDashboardComponent),
    children: [
      {
        path: 'suppliers',
        loadComponent: () => import('../features/procurement/suppliers/suppliers-list.component')
          .then(m => m.SuppliersListComponent)
      },
      {
        path: 'raw-materials',
        loadComponent: () => import('../features/procurement/raw-material/raw-material.component')
          .then(m => m.RawMaterialComponent)
      },
      {
        path: 'supply-orders',
        loadComponent: () => import('../features/procurement/supply-orders/supply-orders.component')
          .then(m => m.SupplyOrdersComponent)
      }
    ]
  },
  {
    path: 'bom',
    canActivate: [authGuard],
    loadComponent: () => import('../features/production/bom/bom.component')
      .then(m => m.BomComponent)
  },
  
  // Redirect unknown routes
  { path: '**', redirectTo: '' }
];
```

**Actions:**
- Add `canActivate: [authGuard]` to all routes that require authentication
- Keep login and public pages without the guard
- Organize routes by feature (public, auth, protected)

---

### Step 9: Add Logout Functionality to Navigation

**File:** `src/shared/components/nav-bar/nav-bar.component.ts`

Add logout method:

```typescript
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      // Navigation is handled in the service
    }
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }
}
```

**File:** `src/shared/components/nav-bar/nav-bar.component.html`

Add logout button to your navbar:

```html
<nav class="navbar">
  <!-- Your existing nav items -->
  
  <div class="nav-actions">
    <ng-container *ngIf="isAuthenticated(); else loginButton">
      <button (click)="logout()" class="btn-logout">
        Logout
      </button>
    </ng-container>
    
    <ng-template #loginButton>
      <a routerLink="/login" class="btn-login">
        Login
      </a>
    </ng-template>
  </div>
</nav>
```

**Actions:**
- Add logout button to your navigation component
- Show/hide login/logout buttons based on authentication status
- Add user profile display if available

---

## Testing the Implementation

### 1. Test Backend Connection

First, ensure your Spring Boot backend is running:

```bash
# In your Spring Boot project directory
./mvnw spring-boot:run
# or
./gradlew bootRun
```

Verify backend is accessible:
- Open browser: `http://localhost:8080/api/auth/login`
- Should see 405 Method Not Allowed (means endpoint exists)

### 2. Test Angular Application

```bash
# In your Angular project directory
npm install
ng serve
```

Open browser: `http://localhost:4200`

### 3. Test Authentication Flow

1. **Try accessing protected route**
   - Navigate to `http://localhost:4200/products`
   - Should redirect to `/login`

2. **Test login**
   - Enter credentials
   - Open browser DevTools → Network tab
   - Submit login form
   - Check for POST request to `/api/auth/login`
   - Verify JWT token in response

3. **Verify token storage**
   - Open DevTools → Application → Local Storage
   - Should see `access_token` key with JWT value

4. **Test authenticated requests**
   - Navigate to protected route (e.g., `/products`)
   - Open Network tab
   - Check API requests have `Authorization: Bearer <token>` header

5. **Test logout**
   - Click logout button
   - Verify token is removed from localStorage
   - Should redirect to login page

6. **Test token expiration**
   - Wait for token to expire (or manually set expired token)
   - Make API request
   - Should receive 401 error
   - Should auto-logout and redirect to login

### 4. Common Issues and Solutions

#### Issue: CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solution:** Configure CORS in Spring Boot:
```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

#### Issue: Token not being sent
**Solution:** Check interceptor is registered in `app.config.ts`

#### Issue: Login successful but still redirecting to login
**Solution:** Verify token is being saved in `auth.service.ts` `login()` method

#### Issue: 401 errors on every request
**Solution:** 
- Check JWT token format in interceptor: `Bearer ${token}`
- Verify Spring Boot expects same format
- Check token expiration

---

## Security Best Practices

### 1. Token Storage

**Current:** Using `localStorage` (suitable for most applications)

**Alternatives:**
- **SessionStorage:** More secure, cleared when tab closes
- **HttpOnly Cookies:** Most secure, not accessible via JavaScript
  - Requires backend to set cookies
  - Prevents XSS attacks

**Recommendation:** For production, consider HttpOnly cookies with CSRF protection

### 2. Token Expiration

Add token expiration check in `auth.service.ts`:

```typescript
private isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000; // Convert to milliseconds
    return Date.now() >= expiry;
  } catch (e) {
    return true;
  }
}

isAuthenticated(): boolean {
  const token = this.getToken();
  if (!token) return false;
  return !this.isTokenExpired(token);
}
```

### 3. Refresh Token Implementation

Implement automatic token refresh before expiration:

```typescript
// In auth.interceptor.ts
import { switchMap, catchError } from 'rxjs/operators';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  // Check if token is about to expire
  if (authService.isTokenExpiring()) {
    return authService.refreshToken().pipe(
      switchMap(() => {
        // Retry request with new token
        const token = authService.getToken();
        const authReq = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        });
        return next(authReq);
      }),
      catchError(error => {
        authService.logout();
        return throwError(() => error);
      })
    );
  }
  
  // Normal flow
  // ... existing code
};
```

### 4. Environment-Specific Configuration

Create multiple environment files:

**File:** `src/core/config/environment.development.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  tokenStorageKey: 'dev_access_token',
  refreshTokenStorageKey: 'dev_refresh_token'
};
```

**File:** `src/core/config/environment.production.ts`
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.yourapp.com/api',
  tokenStorageKey: 'access_token',
  refreshTokenStorageKey: 'refresh_token'
};
```

Update imports to use correct environment based on build mode.

### 5. Protect Against XSS

- Never use `innerHTML` with user input
- Sanitize all user inputs
- Use Angular's built-in sanitization
- Implement Content Security Policy (CSP)

### 6. HTTPS in Production

Always use HTTPS in production:
- Prevents token interception
- Required for secure cookies
- Update `apiUrl` to use `https://`

---

## Spring Boot Backend Checklist

Ensure your Spring Boot backend has:

### 1. JWT Dependencies (pom.xml)
```xml
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.11.5</version>
    <scope>runtime</scope>
</dependency>
```

### 2. Expected JWT Response Format

Your Spring Boot login endpoint should return:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

Adjust `auth.service.ts` if your response structure differs.

### 3. Security Configuration

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated()
            )
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS);
                
        http.addFilterBefore(jwtAuthFilter, 
                            UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

### 4. JWT Filter

Ensure your backend validates JWT tokens on each request and sets authentication context.

---

## Additional Features

### Role-Based Access Control (RBAC)

Add role checking to auth guard:

```typescript
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.hasRole('ADMIN')) {
    return true;
  }

  router.navigate(['/unauthorized']);
  return false;
};

// In AuthService
hasRole(role: string): boolean {
  const token = this.getToken();
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.roles && payload.roles.includes(role);
  } catch (e) {
    return false;
  }
}
```

### Remember Me Functionality

```typescript
// In login component
rememberMe: boolean = false;

login(): void {
  this.authService.login(this.username, this.password, this.rememberMe)
    .subscribe(/* ... */);
}

// In auth service
login(username: string, password: string, rememberMe: boolean) {
  return this.http.post<any>(`${this.apiUrl}/login`, {
    username,
    password,
    rememberMe
  });
}
```

---

## Quick Reference Commands

```bash
# Install dependencies
npm install

# Start development server
ng serve

# Start with specific port
ng serve --port 4300

# Build for production
ng build --configuration production

# Run tests
ng test

# Generate new component
ng generate component features/auth/register

# Generate new service
ng generate service core/auth/token

# Generate new guard
ng generate guard core/guards/role
```

---

## Troubleshooting Commands

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Angular version
ng version

# Check for outdated packages
npm outdated

# Update Angular
ng update @angular/core @angular/cli

# Analyze bundle size
ng build --stats-json
npx webpack-bundle-analyzer dist/angular-test/stats.json
```

---

## Resources

- [Angular HttpClient](https://angular.io/guide/http)
- [Angular Router Guards](https://angular.io/guide/router#preventing-unauthorized-access)
- [JWT.io - JWT Debugger](https://jwt.io/)
- [OWASP JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [Angular Security Guide](https://angular.io/guide/security)

---

## Summary

You now have a complete guide to implement JWT authentication! The key components are:

1. ✅ **Auth Service** - Handles login, token storage, logout
2. ✅ **HTTP Interceptor** - Adds JWT to requests, handles errors
3. ✅ **Auth Guard** - Protects routes from unauthorized access
4. ✅ **Login Component** - User interface for authentication
5. ✅ **Route Configuration** - Defines public and protected routes

Follow the steps in order, test each component, and you'll have a secure JWT-based authentication system!

---

**Need Help?**
- Check browser console for errors
- Check Network tab for API calls
- Verify backend is running and accessible
- Review Spring Boot logs for authentication issues
- Check that token format matches between frontend and backend

