import type { Routes } from '@angular/router';

// Back office opérateur (étape 13 du backend : supervision des courses,
// assignation, litiges, KYC). Fonctionnalités chargées à la demande.
export const routes: Routes = [
  {
    path: '',
    title: 'Safaro — Back office',
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  { path: '**', redirectTo: '' },
];
