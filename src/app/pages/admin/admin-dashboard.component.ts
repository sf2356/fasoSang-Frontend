import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DonService, StatistiqueService } from '../../core/services/api.services';
import { DonStatistiques, Statistiques } from '../../core/models';
import { BarChartComponent, BarDatum } from '../../shared/bar-chart.component';

const MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, BarChartComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Tableau de bord — FasoSang</h1>
      </div>

      <div class="stat-grid" *ngIf="stats">
        <div class="stat-tile">
          <div class="stat-label">Donneurs inscrits</div>
          <div class="stat-value">{{ stats.totalDonneurs }}</div>
          <div class="stat-sub">{{ stats.donneursDisponibles }} disponibles</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Dons réalisés</div>
          <div class="stat-value">{{ stats.totalDons }}</div>
          <div class="stat-sub">{{ stats.donsCeMois }} ce mois — {{ stats.donsCetteSemaine }} cette semaine</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Campagnes</div>
          <div class="stat-value">{{ stats.totalCampagnes }}</div>
          <div class="stat-sub">{{ stats.campagnesEnCours }} en cours — {{ stats.campagnesPlanifiees }} planifiées</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Besoins urgents actifs</div>
          <div class="stat-value">{{ stats.besoinsUrgentsActifs }}</div>
          <div class="stat-sub">
            <span class="badge badge-critical" *ngIf="stats.besoinsUrgentsCritiques > 0">
              {{ stats.besoinsUrgentsCritiques }} critique(s)
            </span>
            <span *ngIf="stats.besoinsUrgentsCritiques === 0">aucun critique</span>
          </div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Centres de collecte</div>
          <div class="stat-value">{{ stats.totalCentres }}</div>
          <div class="stat-sub">{{ stats.centresActifs }} actifs</div>
        </div>
      </div>

      <div class="grid-2 mt-1">
        <div class="card">
          <h2 class="card-title">Répartition des donneurs par groupe sanguin</h2>
          <app-bar-chart [data]="donneursParGroupe" ariaLabel="Donneurs par groupe sanguin"></app-bar-chart>
        </div>
        <div class="card">
          <h2 class="card-title">Dons réalisés par groupe sanguin</h2>
          <app-bar-chart [data]="donsParGroupe" ariaLabel="Dons par groupe sanguin"></app-bar-chart>
        </div>
      </div>

      <div class="card mt-1" *ngIf="evolution.length > 0">
        <h2 class="card-title">Évolution mensuelle des dons</h2>
        <app-bar-chart [data]="evolution" ariaLabel="Évolution mensuelle des dons"></app-bar-chart>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  stats: Statistiques | null = null;
  donneursParGroupe: BarDatum[] = [];
  donsParGroupe: BarDatum[] = [];
  evolution: BarDatum[] = [];

  constructor(private statistiqueService: StatistiqueService, private donService: DonService) {}

  ngOnInit(): void {
    this.statistiqueService.globales().subscribe(s => {
      this.stats = s;
      this.donneursParGroupe = this.toBars(s.repartitionGroupeSanguin);
    });
    this.donService.statistiques().subscribe((s: DonStatistiques) => {
      this.donsParGroupe = this.toBars(s.donsParGroupeSanguin);
      this.evolution = (s.evolutionMensuelle ?? []).map(e => ({
        label: `${MOIS[(e.mois - 1 + 12) % 12]} ${e.annee}`,
        value: e.nombreDons
      }));
    });
  }

  private toBars(map: Record<string, number> | null | undefined): BarDatum[] {
    if (!map) return [];
    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }
}
