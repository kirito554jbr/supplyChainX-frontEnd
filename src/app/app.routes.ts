import { Routes } from '@angular/router';
import { HomeComponent } from '../shared/components/home/home.component';
import { ProductsComponent } from '../shared/components/products/products.component';
import { LoginComponent } from '../features/auth/login/login.component';
import { authGuard } from '../core/guards/auth.guard';
import { roleGuard } from '../core/guards/role.guard';
import { Role } from '../core/models/user.model';

export const routes: Routes = [
  // Public routes (no auth required)
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component')
      .then(m => m.RegisterComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./shared/components/unauthorized/unauthorized.component')
      .then(m => m.UnauthorizedComponent)
  },

  // Products route - accessible to production roles
  {
    path: 'products',
    component: ProductsComponent,
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.CHEF_PRODUCTION,
      Role.SUPERVISEUR_PRODUCTION,
      Role.PLANIFICATEUR
    ])]
  },



  // Procurement routes - Supply Manager, Logistics Supervisor
  {
    path: 'procurement',
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.GESTIONNAIRE_APPROVISIONNEMENT,
      Role.SUPERVISEUR_LOGISTIQUE,
      Role.RESPONSABLE_ACHATS,
      Role.PLANIFICATEUR
    ])],
    loadComponent: () => import('../features/procurement/procurement-dashboard.component')
      .then(m => m.ProcurementDashboardComponent),
    children: [
      {
        path: 'suppliers',
        loadComponent: () => import('../features/procurement/suppliers/suppliers-list.component')
          .then(m => m.SuppliersListComponent),
        canActivate: [roleGuard([
          Role.ADMIN,
          Role.GESTIONNAIRE_APPROVISIONNEMENT,
          Role.SUPERVISEUR_LOGISTIQUE
        ])]
      },
      {
        path: 'raw-materials',
        loadComponent: () => import('../features/procurement/raw-material/raw-material.component')
          .then(m => m.RawMaterialComponent),
        canActivate: [roleGuard([
          Role.ADMIN,
          Role.GESTIONNAIRE_APPROVISIONNEMENT,
          Role.SUPERVISEUR_LOGISTIQUE,
          Role.PLANIFICATEUR
        ])]
      },
      {
        path: 'supply-orders',
        loadComponent: () => import('../features/procurement/supply-orders/supply-orders.component')
          .then(m => m.SupplyOrdersComponent),
        canActivate: [roleGuard([
          Role.ADMIN,
          Role.RESPONSABLE_ACHATS,
          Role.SUPERVISEUR_LOGISTIQUE
        ])]
      }
    ]
  },

  // Production Dashboard - Production Manager, Planner, Production Supervisor
  {
    path: 'production',
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.CHEF_PRODUCTION,
      Role.PLANIFICATEUR,
      Role.SUPERVISEUR_PRODUCTION
    ])],
    loadComponent: () => import('../features/production/production-dashboard/production-dashboard.component')
      .then(m => m.ProductionDashboardComponent),
    children: [
      {
        path: 'products',
        component: ProductsComponent
      },
      {
        path: 'bom',
        loadComponent: () => import('../features/production/bom/bom.component')
          .then(m => m.BomComponent)
      }
    ]
  },

  // Delivery Dashboard - Delivery Supervisor, Sales Manager
  {
    path: 'delivery',
    canActivate: [roleGuard([
      Role.ADMIN,
      Role.SUPERVISEUR_LIVRAISONS,
      Role.GESTIONNAIRE_COMMERCIAL,
      Role.SUPERVISEUR_LOGISTIQUE
    ])],
    loadComponent: () => import('./features/delivery/components/delivery-dashboard/delivery-dashboard.component')
      .then(m => m.DeliveryDashboardComponent)
  },

  // Admin routes - Admin only
  {
    path: 'admin',
    canActivate: [roleGuard([Role.ADMIN])],
    children: [
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users/user-list/user-list.component')
          .then(m => m.UserListComponent)
      },
      {
        path: 'users/new',
        loadComponent: () => import('./features/admin/users/user-form/user-form.component')
          .then(m => m.UserFormComponent)
      },
      {
        path: 'users/edit/:id',
        loadComponent: () => import('./features/admin/users/user-form/user-form.component')
          .then(m => m.UserFormComponent)
      }
    ]
  },

  // Backward compatibility redirects
  { path: 'bom', redirectTo: '/production/bom', pathMatch: 'full' },
  { path: 'products', redirectTo: '/production/products', pathMatch: 'full' },

  // Redirect unknown routes
  { path: '**', redirectTo: '' }
];
