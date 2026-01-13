import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../config/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Get token from localStorage
  const token = localStorage.getItem(environment.tokenStorageKey);

  console.log('🔐 Auth Interceptor:', {
    url: req.url,
    token: token ? 'Token present' : 'No token',
    method: req.method
  });

  // If token exists, clone the request and add Authorization header
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('✅ Added Authorization header');
  } else {
    console.log('⚠️ No token found in localStorage');
  }

  return next(req);
};

