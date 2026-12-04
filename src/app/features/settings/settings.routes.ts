import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';

export const SETTINGS_ROUTES: Routes = [
  { path: '', canActivate: [adminGuard], loadComponent: () =>
      import('./settings-form/settings-form.component').then(m => m.SettingsFormComponent) },
];