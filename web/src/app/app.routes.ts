import { Routes } from '@angular/router';

/**
 * Root routes. Every feature is lazy-loaded through its own *.routes.ts
 * file so the initial bundle stays small.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'customers' },
  {
    path: 'customers',
    loadChildren: () =>
      import('./features/customers/customers.routes').then(m => m.CUSTOMERS_ROUTES),
  },
  { path: '**', redirectTo: 'customers' },
];
