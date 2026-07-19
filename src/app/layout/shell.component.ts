import { Component, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/api.services';

interface NavItem { path: string; label: string; icon: string; exact: boolean; }

/**
 * Layout des espaces connectés : sidebar de navigation par rôle
 * + topbar (notifications, profil, déconnexion).
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <!-- Overlay mobile -->
      <div class="overlay" *ngIf="sidebarOuverte" (click)="sidebarOuverte = false"></div>

      <!-- ===== Sidebar ===== -->
      <aside class="sidebar" [class.ouverte]="sidebarOuverte">
        <a class="brand" [routerLink]="homeLink()">
          <span class="brand-drop">🩸</span>
          <span class="brand-nom">FasoSang</span>
        </a>
        <div class="role-chip">{{ roleLabel() }}</div>

        <nav class="nav">
          <a *ngFor="let l of links()" [routerLink]="l.path"
             routerLinkActive="active" [routerLinkActiveOptions]="{ exact: l.exact }"
             (click)="sidebarOuverte = false">
            <span class="ic">{{ l.icon }}</span>
            <span>{{ l.label }}</span>
            <span class="pastille" *ngIf="l.path.endsWith('/notifications') && nonLues > 0">{{ nonLues }}</span>
          </a>
        </nav>

        <div class="sidebar-pied">
          <a routerLink="/accueil" (click)="sidebarOuverte = false">
            <span class="ic">🌍</span><span>Site public</span>
          </a>
          <button (click)="auth.logout()">
            <span class="ic">🚪</span><span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <!-- ===== Contenu ===== -->
      <div class="principal">
        <header class="topbar">
          <button class="burger" (click)="sidebarOuverte = !sidebarOuverte" aria-label="Menu">☰</button>
          <div class="spacer"></div>
          <a class="cloche" routerLink="/donneur/notifications" *ngIf="auth.role === 'DONNEUR'" title="Notifications">
            🔔<span class="pastille" *ngIf="nonLues > 0">{{ nonLues }}</span>
          </a>
          <div class="profil">
            <div class="avatar">{{ initiales() }}</div>
            <div class="profil-txt">
              <span class="profil-nom">{{ auth.user()?.prenom }} {{ auth.user()?.nom }}</span>
              <span class="profil-role">{{ roleLabel() }}</span>
            </div>
          </div>
        </header>
        <main class="contenu">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; background: var(--surface-1); }

    /* ----- Sidebar ----- */
    .sidebar {
      width: 240px; flex-shrink: 0; display: flex; flex-direction: column;
      background: linear-gradient(180deg, #8e0e17 0%, #6d0a11 100%);
      color: #fff; position: sticky; top: 0; height: 100vh;
    }
    .brand { display: flex; align-items: center; gap: .55rem; padding: 1.1rem 1.2rem .6rem; }
    .brand-drop { font-size: 1.5rem; }
    .brand-nom { font-size: 1.3rem; font-weight: 800; color: #fff; letter-spacing: .02em; }
    .role-chip {
      margin: 0 1.2rem .9rem; padding: .15rem .6rem; align-self: flex-start;
      background: rgba(255,255,255,.14); border-radius: 999px;
      font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em;
    }
    .nav { display: flex; flex-direction: column; gap: .15rem; padding: .4rem .7rem; flex: 1; }
    .nav a, .sidebar-pied a, .sidebar-pied button {
      display: flex; align-items: center; gap: .7rem;
      padding: .6rem .8rem; border-radius: 9px; color: rgba(255,255,255,.85);
      font-weight: 600; font-size: .93rem; text-decoration: none;
      background: none; border: none; cursor: pointer; width: 100%; text-align: left;
      font-family: inherit; transition: background .15s;
    }
    .nav a:hover, .sidebar-pied a:hover, .sidebar-pied button:hover { background: rgba(255,255,255,.1); }
    .nav a.active { background: #fff; color: var(--rouge); }
    .ic { width: 1.4rem; text-align: center; }
    .pastille {
      margin-left: auto; background: #fff; color: var(--rouge);
      border-radius: 999px; font-size: .72rem; font-weight: 800;
      padding: .05rem .45rem; min-width: 1.2rem; text-align: center;
    }
    .nav a.active .pastille { background: var(--rouge); color: #fff; }
    .sidebar-pied { padding: .7rem; border-top: 1px solid rgba(255,255,255,.15); }

    /* ----- Zone principale ----- */
    .principal { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .topbar {
      position: sticky; top: 0; z-index: 15;
      display: flex; align-items: center; gap: 1rem;
      background: #fff; border-bottom: 1px solid var(--border);
      padding: .55rem 1.25rem; min-height: 56px;
    }
    .burger { display: none; background: none; border: none; font-size: 1.3rem; cursor: pointer; color: var(--text-primary); }
    .cloche { position: relative; font-size: 1.15rem; text-decoration: none; }
    .cloche .pastille { position: absolute; top: -6px; right: -10px; background: var(--rouge); color: #fff; }
    .profil { display: flex; align-items: center; gap: .6rem; }
    .avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: var(--rouge-pale); color: var(--rouge);
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: .85rem;
    }
    .profil-txt { display: flex; flex-direction: column; line-height: 1.15; }
    .profil-nom { font-weight: 700; font-size: .88rem; }
    .profil-role { font-size: .72rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em; }
    .contenu { flex: 1; }

    /* ----- Mobile ----- */
    .overlay { display: none; }
    @media (max-width: 900px) {
      .sidebar {
        position: fixed; left: -260px; z-index: 40; transition: left .25s ease;
        box-shadow: 4px 0 20px rgba(0,0,0,.25);
      }
      .sidebar.ouverte { left: 0; }
      .overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,.35); z-index: 30; }
      .burger { display: block; }
      .profil-txt { display: none; }
    }
  `]
})
export class ShellComponent implements OnInit {
  sidebarOuverte = false;
  nonLues = 0;

  constructor(public auth: AuthService, private notificationService: NotificationService) {}

  ngOnInit(): void {
    if (this.auth.role === 'DONNEUR') {
      this.notificationService.compteNonLues().subscribe({
        next: (n) => this.nonLues = n,
        error: () => { /* silencieux */ }
      });
    }
  }

  readonly homeLink = computed(() => this.auth.homeFor(this.auth.user()?.role ?? null));

  readonly links = computed<NavItem[]>(() => {
    switch (this.auth.user()?.role) {
      case 'DONNEUR':
        return [
          { path: '/donneur', label: 'Tableau de bord', icon: '📊', exact: true },
          { path: '/donneur/historique', label: 'Mes dons', icon: '🩸', exact: false },
          { path: '/donneur/notifications', label: 'Notifications', icon: '🔔', exact: false },
          { path: '/donneur/profil', label: 'Mon profil', icon: '👤', exact: false }
        ];
      case 'CENTRE':
        return [
          { path: '/centre', label: 'Tableau de bord', icon: '📊', exact: true },
          { path: '/centre/campagnes', label: 'Campagnes', icon: '📅', exact: false },
          { path: '/centre/besoins-urgents', label: 'Besoins urgents', icon: '🚨', exact: false },
          { path: '/centre/dons', label: 'Dons', icon: '🩸', exact: false },
          { path: '/centre/donneurs', label: 'Donneurs', icon: '🔎', exact: false }
        ];
      case 'ADMIN':
        return [
          { path: '/admin', label: 'Tableau de bord', icon: '📊', exact: true },
          { path: '/admin/donneurs', label: 'Donneurs', icon: '🔎', exact: false },
          { path: '/admin/centres', label: 'Centres', icon: '🏥', exact: false }
        ];
      default:
        return [];
    }
  });

  roleLabel(): string {
    switch (this.auth.user()?.role) {
      case 'DONNEUR': return 'Donneur';
      case 'CENTRE': return 'Centre de collecte';
      case 'ADMIN': return 'Administrateur';
      default: return '';
    }
  }

  initiales(): string {
    const u = this.auth.user();
    if (!u) return '';
    return ((u.prenom?.[0] ?? '') + (u.nom?.[0] ?? '')).toUpperCase();
  }
}
