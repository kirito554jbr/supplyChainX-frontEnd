import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import * as AOS from 'aos';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, OnDestroy {

  // Stats animation
  stats = [
    { value: 0, target: 500, suffix: '+', label: 'Active Users', color: 'blue' },
    { value: 0, target: 10000, suffix: '+', label: 'Orders Processed', color: 'green' },
    { value: 0, target: 99.9, suffix: '%', label: 'Uptime', color: 'purple' },
    { value: 0, target: 24, suffix: '/7', label: 'Support', color: 'yellow' }
  ];

  features = [
    {
      icon: 'production',
      title: 'Production Management',
      description: 'Manage production orders, track manufacturing processes, and optimize your production workflow.',
      color: 'blue',
      route: '/production'
    },
    {
      icon: 'procurement',
      title: 'Procurement',
      description: 'Handle supply orders, manage suppliers, and streamline your procurement process.',
      color: 'green',
      route: '/procurement/suppliers'
    },
    {
      icon: 'sales',
      title: 'Sales Orders',
      description: 'Create and manage sales orders, track customer relationships, and monitor order fulfillment.',
      color: 'purple',
      route: '/sales'
    },
    {
      icon: 'delivery',
      title: 'Delivery Management',
      description: 'Track deliveries, manage logistics, and ensure timely distribution of your products.',
      color: 'yellow',
      route: '/delivery'
    },
    {
      icon: 'inventory',
      title: 'Inventory Control',
      description: 'Monitor materials and products in real-time, manage stock levels, and optimize inventory.',
      color: 'red',
      route: '/inventory'
    },
    {
      icon: 'users',
      title: 'User Management',
      description: 'Control user access, manage roles and permissions, and maintain system security.',
      color: 'indigo',
      route: '/admin/users'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Initialize AOS
    AOS.init({
      duration: 1000,
      easing: 'ease-in-out',
      once: false,
      mirror: true
    });

    // Animate stats
    this.animateStats();
  }

  ngOnDestroy(): void {
    AOS.refresh();
  }

  animateStats(): void {
    this.stats.forEach((stat, index) => {
      setTimeout(() => {
        this.animateStat(stat);
      }, index * 200);
    });
  }

  animateStat(stat: any): void {
    const duration = 2000;
    const steps = 60;
    const increment = stat.target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= stat.target) {
        stat.value = stat.target;
        clearInterval(timer);
      } else {
        stat.value = Math.floor(current * 10) / 10;
      }
    }, duration / steps);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  getStarted(): void {
    this.router.navigate(['/procurement/suppliers']);
  }
}
