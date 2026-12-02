import { Routes } from '@angular/router';

/** Lazy route table of the customers feature (loaded by app.routes.ts). */
export const CUSTOMERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/customer-list.component').then(m => m.CustomerListComponent),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/customer-form.component').then(m => m.CustomerFormComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/customer-detail.component').then(m => m.CustomerDetailComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/customer-form.component').then(m => m.CustomerFormComponent),
  },
];
