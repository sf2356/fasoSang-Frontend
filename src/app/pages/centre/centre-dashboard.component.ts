import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CentreService, DonService, StatistiqueService } from '../../core/services/api.services';
import { Centre, DonStatistiques, Statistiques } from '../../core/models';
import { BarChartComponent, BarDatum } from '../../shared/bar-chart.component';

@Component({
  selector: 'app-centre-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, BarChartComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>{{ centre?.nom || 'Tableau de bord' }}</h1>
          <p class="muted" *ngIf="centre">{{ centre.adresse }} — {{ centre.ville }}</p>
        </div>
        <div style="display:flex; gap:.5rem; flex-wrap:wrap">
          <a class="btn btn-sm" routerLink="/centre/besoins-urgents">🚨 Publier un besoin urgent</a>
          <a class="btn btn-outline btn-sm" routerLink="/centre/campagnes">📅 Nouvelle campagne</a>
        </div>
      </div>

      <div class="stat-grid" *ngIf="statsCentre">
        <div class="stat-tile">
          <div class="stat-label">Dons du centre</div>
          <div class="stat-value">{{ statsCentre['donsTotal'] ?? 0 }}</div>
          <div class="stat-sub">{{ statsCentre['donsCeMois'] ?? 0 }} ce mois-ci</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Campagnes</div>
          <div class="stat-value">{{ statsCentre['campagnesTotal'] ?? 0 }}</div>
          <div class="stat-sub">{{ statsCentre['campagnesEnCours'] ?? 0 }} en cours</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Urgences actives</div>
          <div class="stat-value">{{ statsCentre['urgencesActives'] ?? 0 }}</div>
        </div>
        <div class="stat-tile" *ngIf="statsGlobales">
          <div class="stat-label">Donneurs inscrits (plateforme)</div>
          <div class="stat-value">{{ statsGlobales.totalDonneurs }}</div>
          <div class="stat-sub">{{ statsGlobales.donneursDisponibles }} disponibles</div>
        </div>
      </div>

      <div class="grid-2 mt-1">
        <div class="card">
          <h2 class="card-title">Dons par groupe sanguin (plateforme)</h2>
          <app-bar-chart [data]="donsParGroupe" ariaLabel="Dons par groupe sanguin"></app-bar-chart>
        </div>
        <div class="card">
          <h2 class="card-title">Répartition des donneurs par groupe</h2>
          <app-bar-chart [data]="donneursParGroupe" ariaLabel="Donneurs par groupe sanguin"></app-bar-chart>
        </div>
      </div>
    </div>
  `
})
export class CentreDashboardComponent implements OnInit {
  centre: Centre | null = null;
  statsCentre: Record<string, number> | null = null;
  statsGlobales: Statistiques | null = null;
  donsParGroupe: BarDatum[] = [];
  donneursParGroupe: BarDatum[] = [];

  constructor(
    private centreService: CentreService,
    private statistiqueService: StatistiqueService,
    private donService: DonService
  ) {}

  ngOnInit(): void {
    this.centreService.me().subscribe(c => {
      this.centre = c;
      this.statistiqueService.centre(c.id).subscribe(s => this.statsCentre = s);
    });
    this.statistiqueService.globales().subscribe(s => {
      this.statsGlobales = s;
      this.donneursParGroupe = this.toBars(s.repartitionGroupeSanguin);
    });
    this.donService.statistiques().subscribe((s: DonStatistiques) => {
      this.donsParGroupe = this.toBars(s.donsParGroupeSanguin);
    });
  }

  private toBars(map: Record<string, number> | null | undefined): BarDatum[] {
    if (!map) return [];
    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }
}
