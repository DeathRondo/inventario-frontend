import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';

export const CATEGORIES_ROUTES: Routes = [
  { path: '', loadComponent: () =>
      import('./category-list/category-list.component').then(m => m.CategoryListComponent) },
  { path: 'new', canActivate: [adminGuard], loadComponent: () =>
      import('./category-form/category-form.component').then(m => m.CategoryFormComponent) },
  { path: ':id/edit', canActivate: [adminGuard], loadComponent: () =>
      import('./category-form/category-form.component').then(m => m.CategoryFormComponent) },
];