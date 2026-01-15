import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, Router, NavigationEnd, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-production-dashboard',
  imports: [CommonModule, RouterLink, RouterOutlet, RouterLinkActive],
  templateUrl: './production-dashboard.component.html',
  styleUrl: './production-dashboard.component.css'
})
export class ProductionDashboardComponent {
  private activeChildRoute = false;

  constructor(private router: Router) {
    // Check if we're on a child route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.activeChildRoute = this.router.url !== '/production';
    });

    // Initial check
    this.activeChildRoute = this.router.url !== '/production';
  }

  hasActiveChildRoute(): boolean {
    return this.activeChildRoute;
  }
}

