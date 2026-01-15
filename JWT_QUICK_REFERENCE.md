# JWT Implementation - Quick Reference

This is a condensed version of the full implementation guide for quick reference.

## 📋 Prerequisites Checklist

- [ ] Spring Boot backend running on `http://localhost:8080`
- [ ] Backend has JWT authentication endpoints
- [ ] Angular project dependencies installed (`npm install`)

## 🔥 Quick Setup (5 Steps)

### 1. Configure Environment
**File:** `src/core/config/environment.ts`
```typescript
export const environment = {
  apiUrl: 'http://localhost:8080/api', // Update this!
  tokenStorageKey: 'access_token',
  refreshTokenStorageKey: 'refresh_token'
};
```

### 2. Update API Endpoints
**File:** `src/api/auth.api.ts`
```typescript
export const AuthApi = {
  BASE: '/auth',
  LOGIN: '/login',
  REGISTER: '/register',
  LOGOUT: '/logout',
  REFRESH: '/refresh'
};
```

### 3. Create Auth Guard
**File:** `src/core/guards/auth.guard.ts`
```typescript
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/components/services/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) {
    return true;
  }
  
  router.navigate(['/login']);
  return false;
};
```

### 4. Register Interceptor
**File:** `src/app/app.config.ts`

**For Functional Interceptor (Angular 15+):**
```typescript
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};
```

**For Class-Based Interceptor:**
```typescript
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { JwtInterceptor } from '../core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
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

### 5. Protect Routes
**File:** `src/app/app.routes.ts`
```typescript
import { authGuard } from '../core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: 'protected-route',
    component: SomeComponent,
    canActivate: [authGuard]  // Add this!
  }
];
```

## 🧪 Testing Checklist

- [ ] Start Spring Boot backend
- [ ] Start Angular app (`ng serve`)
- [ ] Navigate to protected route → redirects to login
- [ ] Login with valid credentials
- [ ] Check localStorage for token (DevTools → Application → Local Storage)
- [ ] Navigate to protected route → access granted
- [ ] Check Network tab → Authorization header present
- [ ] Logout → token removed, redirected to login

## 🔍 Debug Commands

```bash
# Check if backend is running
curl http://localhost:8080/api/auth/login

# Start Angular with verbose logging
ng serve --verbose

# Check browser console for errors (F12)
# Check Network tab for API calls
# Check Application tab for localStorage
```

## 🐛 Common Errors & Fixes

| Error | Solution |
|-------|----------|
| CORS Error | Configure CORS in Spring Boot backend |
| 401 on all requests | Check interceptor registration in `app.config.ts` |
| Token not saved | Verify `saveToken()` is called after login |
| Redirect loop | Check `isAuthenticated()` logic |
| Module not found | Run `npm install` |

## 📦 Required Files

Your project should have these key files:

```
src/
├── api/
│   └── auth.api.ts                    ✅ API endpoints
├── core/
│   ├── config/
│   │   └── environment.ts             ✅ Configuration
│   ├── guards/
│   │   └── auth.guard.ts              ✅ Route protection
│   └── interceptors/
│       └── auth.interceptor.ts        ✅ JWT injection
├── shared/components/services/
│   └── auth.service.ts                ✅ Auth logic
├── features/auth/login/
│   ├── login.component.ts             ✅ Login UI
│   └── login.component.html
└── app/
    ├── app.config.ts                  ✅ Interceptor registration
    └── app.routes.ts                  ✅ Route guards
```

## 🔑 Expected Backend Response

Your Spring Boot login endpoint should return:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

If your response format is different, update `auth.service.ts` accordingly.

## 🚀 Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Start development server
ng serve

# 3. Open browser
# Navigate to http://localhost:4200

# 4. Generate auth guard (if needed)
ng generate guard core/guards/auth

# 5. Generate login component (if needed)
ng generate component features/auth/login
```

## 📚 Full Documentation

For detailed implementation with code examples:
👉 **[Read the complete JWT Implementation Guide](./JWT_IMPLEMENTATION_GUIDE.md)**

---

**Need help?** Check the full guide or review the troubleshooting section.

