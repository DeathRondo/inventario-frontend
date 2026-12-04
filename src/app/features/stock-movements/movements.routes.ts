import { Routes } from '@angular/router';

export const MOVEMENTS_ROUTES: Routes = [
  { path: '', loadComponent: () =>
      import('./movement-list/movement-list.component').then(m => m.MovementListComponent) },
  { path: 'new', loadComponent: () =>
      import('./movement-form/movement-form.component').then(m => m.MovementFormComponent) },
];