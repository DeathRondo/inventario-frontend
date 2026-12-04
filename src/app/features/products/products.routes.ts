import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';


export const PRODUCTS_ROUTES: Routes = [
  { path: '', loadComponent: () =>
      import('./product-list/product-list.component').then(m => m.ProductListComponent) },
  { path: 'new', loadComponent: () =>
      import('./product-form/product-form.components').then(m => m.ProductFormComponent) },
  { path: ':id/edit', loadComponent: () =>
      import('./product-form/product-form.components').then(m => m.ProductFormComponent) },
   { path: ':id/barcodes', canActivate: [adminGuard], loadComponent: () =>
      import('./product-barcodes/product-barcodes.component').then(m => m.ProductBarcodesComponent) },

];