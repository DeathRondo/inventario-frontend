import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  { path: 'login', loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'users',      loadChildren: () =>
          import('./features/users/user.routes').then(m => m.USERS_ROUTES) },
      { path: 'categories', loadChildren: () =>
          import('./features/categories/categories.routes').then(m => m.CATEGORIES_ROUTES) },
      { path: 'products',   loadChildren: () =>
          import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES) },
      { path: 'movements',  loadChildren: () =>
          import('./features/stock-movements/movements.routes').then(m => m.MOVEMENTS_ROUTES) },
      { path: 'suppliers', loadChildren: () =>
          import('./features/suppliers/suppliers.routes').then(m => m.SUPPLIERS_ROUTES) },
      { path: 'settings', loadChildren: () =>
          import('./features/settings/settings.routes').then(m => m.SETTINGS_ROUTES) },
      { path: 'purchase-orders', loadChildren: () =>
          import('./features/purchase-orders/purchase-orders.route')
        .then(m => m.PURCHASE_ORDERS_ROUTES) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];