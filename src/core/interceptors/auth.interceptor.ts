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

  // Debug logging
  console.log('🔐 Auth Interceptor:', {
    url: req.url,
    hasToken: !!token,
    token: token ? `${token.substring(0, 20)}...` : 'No token'
  });

  // Clone request and add Authorization header if token exists
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}` // Standard JWT format
      }
    });
    console.log('✅ Authorization header added');
  } else {
    console.warn('⚠️ No token found, request sent without authentication');
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('❌ HTTP Error:', {
        status: error.status,
        message: error.message,
        url: error.url
      });

      // Handle authentication errors
      if (error.status === 401 || error.status === 403) {
        console.log('🔒 Authentication error, redirecting to login');
        // Token expired or invalid
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
