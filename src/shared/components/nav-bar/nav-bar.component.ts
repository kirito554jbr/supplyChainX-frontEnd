import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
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

  /**
   * Get user initials from JWT token (first letter of firstName and lastName)
   */
  getUserInitials(): string {
    const token = this.authService.getToken();
    if (!token) return 'U';

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const firstName = payload.firstName || '';
      const lastName = payload.lastName || '';

      const firstInitial = firstName.charAt(0).toUpperCase();
      const lastInitial = lastName.charAt(0).toUpperCase();

      return firstInitial + lastInitial || 'U';
    } catch (e) {
      return 'U';
    }
  }

  /**
   * Get user full name from JWT token
   */
  getUserFullName(): string {
    const token = this.authService.getToken();
    if (!token) return 'User';

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const firstName = payload.firstName || '';
      const lastName = payload.lastName || '';

      return `${firstName} ${lastName}`.trim() || 'User';
    } catch (e) {
      return 'User';
    }
  }

  /**
   * Get user email from JWT token
   */
  getUserEmail(): string {
    const token = this.authService.getToken();
    if (!token) return '';

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.sub || payload.email || '';
    } catch (e) {
      return '';
    }
  }
}
