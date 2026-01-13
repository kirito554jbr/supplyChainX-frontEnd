import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-procurement-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './procurement-dashboard.component.html',
  styleUrl: './procurement-dashboard.component.css'
})
export class ProcurementDashboardComponent {
  menuItems = [
    {
      title: 'Fournisseurs',
      description: 'Gérer les fournisseurs',
      icon: '🏢',
      route: '/procurement/suppliers',
      color: 'bg-blue-500'
    },
    {
      title: 'Matières Premières',
      description: 'Gérer les matières premières',
      icon: '📦',
      route: '/procurement/raw-materials',
      color: 'bg-green-500'
    },
    {
      title: 'Commandes d\'Approvisionnement',
      description: 'Gérer les commandes',
      icon: '📋',
      route: '/procurement/supply-orders',
      color: 'bg-purple-500'
    },
    {
      title: 'Inventaire',
      description: 'Consulter l\'inventaire',
      icon: '📊',
      route: '/procurement/inventory',
      color: 'bg-yellow-500'
    }
  ];
}

