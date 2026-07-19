import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accueil' },

  /* ---- Pages publiques ---- */
  {
    path: 'accueil',
    loadComponent: () => import('./pages/accueil/accueil.component').then(m => m.AccueilComponent)
  },
  {
    path: 'connexion',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'inscription',
    loadComponent: () => import('./pages/auth/register.component').then(m => m.RegisterComponent)
  },

  /* ---- Espaces connectés (layout avec sidebar) ---- */
  {
    path: '',
    loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      /* Espace Donneur */
      {
        path: 'donneur',
        canActivate: [roleGuard('DONNEUR')],
        children: [
          { path: '', loadComponent: () => import('./pages/donneur/donneur-dashboard.component').then(m => m.DonneurDashboardComponent) },
          { path: 'profil', loadComponent: () => import('./pages/donneur/donneur-profil.component').then(m => m.DonneurProfilComponent) },
          { path: 'historique', loadComponent: () => import('./pages/donneur/donneur-historique.component').then(m => m.DonneurHistoriqueComponent) },
          { path: 'notifications', loadComponent: () => import('./pages/donneur/donneur-notifications.component').then(m => m.DonneurNotificationsComponent) }
        ]
      },

      /* Espace Centre */
      {
        path: 'centre',
        canActivate: [roleGuard('CENTRE')],
        children: [
          { path: '', loadComponent: () => import('./pages/centre/centre-dashboard.component').then(m => m.CentreDashboardComponent) },
          { path: 'campagnes', loadComponent: () => import('./pages/centre/centre-campagnes.component').then(m => m.CentreCampagnesComponent) },
          { path: 'besoins-urgents', loadComponent: () => import('./pages/centre/centre-besoins.component').then(m => m.CentreBesoinsComponent) },
          { path: 'dons', loadComponent: () => import('./pages/centre/centre-dons.component').then(m => m.CentreDonsComponent) },
          { path: 'donneurs', loadComponent: () => import('./pages/centre/centre-donneurs.component').then(m => m.CentreDonneursComponent) }
        ]
      },

      /* Espace Admin */
      {
        path: 'admin',
        canActivate: [roleGuard('ADMIN')],
        children: [
          { path: '', loadComponent: () => import('./pages/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
          { path: 'donneurs', loadComponent: () => import('./pages/centre/centre-donneurs.component').then(m => m.CentreDonneursComponent) },
          { path: 'centres', loadComponent: () => import('./pages/admin/admin-centres.component').then(m => m.AdminCentresComponent) }
        ]
      }
    ]
  },

  { path: '**', redirectTo: 'accueil' }
];
