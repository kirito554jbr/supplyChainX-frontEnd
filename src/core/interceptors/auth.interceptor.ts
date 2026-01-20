import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse,
  HttpRequest
} from '@angular/common/http';
import { catchError, throwError, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/components/services/auth.service';

/**
 * Helper function to add Authorization header to request
 */
function addTokenToRequest(request: HttpRequest<any>, token: string): HttpRequest<any> {
  return request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
}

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
    authReq = addTokenToRequest(req, token);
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

      // Handle 401 errors with token refresh (except for refresh endpoint itself)
      if (error.status === 401 && !req.url.includes('/auth/refresh') && !req.url.includes('/auth/login')) {
        console.log('🔄 Token expired, attempting to refresh token...');

        return authService.refreshToken().pipe(
          switchMap((response) => {
            // Token refresh successful - retry original request with new token
            console.log('✅ Token refreshed successfully, retrying original request');
            const newToken = response.accessToken;
            const retryReq = addTokenToRequest(req, newToken);
            return next(retryReq);
          }),
          catchError((refreshError) => {
            // Token refresh failed - logout user
            console.error('❌ Token refresh failed, logging out user');
            authService.logout();
            router.navigate(['/login']);
            return throwError(() => refreshError);
          })
        );
      }

      // Handle 403 errors or other authentication failures
      if (error.status === 403 || (error.status === 401 && req.url.includes('/auth/refresh'))) {
        console.log('🔒 Authentication/Authorization error, redirecting to login');
        authService.logout();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
