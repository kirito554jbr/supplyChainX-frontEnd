import { Routes } from '@angular/router';
import {HomeComponent} from '../shared/components/home/home.component';
import {ProductsComponent} from '../shared/components/products/products.component';

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "products", component: ProductsComponent },

  // Procurement Dashboard with nested routes
  {
    path: 'procurement',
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

  // Direct routes (for backward compatibility)
  {
    path: "suppliers",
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
  },

  // Production routes
  {
    path: 'production/bom',
    loadComponent: () => import('../features/production/bom/bom.component')
      .then(m => m.BomComponent)
  }

];
