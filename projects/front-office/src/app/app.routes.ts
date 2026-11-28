import type { Routes } from '@angular/router';

// Chaque fonctionnalité est chargée à la demande (budget < 300 Ko au premier
// chargement, cahier des charges §18). Étapes suivantes : auth (F3), booking
// (F4), rides (F5).
export const routes: Routes = [
  {
    path: '',
    title: 'Safaro — Réservez. Suivez. Arrivez.',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
  },
  { path: '**', redirectTo: '' },
];
