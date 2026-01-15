import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../shared/components/services/auth.service';
import { Role } from '../models/user.model';

/**
 * Role Guard - Checks if user has required role to access route
 * Usage: canActivate: [roleGuard([Role.ADMIN, Role.GESTIONNAIRE_APPROVISIONNEMENT])]
 */
export const roleGuard = (allowedRoles: Role[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
      router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    }

    const userRole = authService.getUserRole();

    // Debug logging
    console.log('Role Guard Check:', {
      userRole: userRole,
      allowedRoles: allowedRoles,
      route: state.url
    });

    if (!userRole) {
      console.log('No user role found, redirecting to unauthorized');
      router.navigate(['/unauthorized']);
      return false;
    }

    // Check if user has one of the allowed roles (case-insensitive comparison)
    const hasAccess = allowedRoles.some(role =>
      role.toString().toUpperCase() === userRole.toString().toUpperCase()
    );

    if (hasAccess) {
      console.log('Access granted');
      return true;
    }

    // Redirect to unauthorized page
    console.log('Access denied, redirecting to unauthorized');
    router.navigate(['/unauthorized']);
    return false;
  };
};

