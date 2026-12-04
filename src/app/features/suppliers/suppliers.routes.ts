import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';

export const SUPPLIERS_ROUTES: Routes = [
  { path: '', loadComponent: () =>
      import('./supplier-list/supplier-list.component').then(m => m.SupplierListComponent) },
  { path: 'new', canActivate: [adminGuard], loadComponent: () =>
      import('./supplier-form/supplier-form.component').then(m => m.SupplierFormComponent) },
  { path: ':id/edit', canActivate: [adminGuard], loadComponent: () =>
      import('./supplier-form/supplier-form.component').then(m => m.SupplierFormComponent) },
];