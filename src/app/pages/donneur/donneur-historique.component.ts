import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DonService } from '../../core/services/api.services';
import { Don, DonStatistiques, LABELS_STATUT_DON, labelGroupe } from '../../core/models';

@Component({
  selector: 'app-donneur-historique',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Mon historique de dons</h1>
      </div>

      <div class="stat-grid" *ngIf="stats">
        <div class="stat-tile">
          <div class="stat-label">Total de mes dons</div>
          <div class="stat-value">{{ stats.totalDonsDonneur ?? 0 }}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Dernier don</div>
          <div class="stat-value" style="font-size:1.3rem">{{ stats.dernierDon ? (stats.dernierDon | date:'dd/MM/yyyy') : '—' }}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Volume total donné</div>
          <div class="stat-value" style="font-size:1.3rem">{{ volumeTotal() }} ml</div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Vies potentiellement sauvées</div>
          <div class="stat-value">{{ (stats.totalDonsDonneur ?? 0) * 3 }}</div>
          <div class="stat-sub">≈ 3 vies par don</div>
        </div>
      </div>

      <div class="card mt-1">
        <h2 class="card-title">Détail des dons</h2>
        <div class="empty" *ngIf="dons.length === 0">Aucun don enregistré pour le moment.</div>
        <div class="table-wrap" *ngIf="dons.length > 0">
          <table class="data">
            <thead>
              <tr>
                <th>Date</th><th>Centre</th><th>Campagne</th><th>Volume</th><th>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of dons">
                <td>{{ d.dateDon | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>{{ d.centreNom }}</td>
                <td>{{ d.campagneTitre || '—' }}</td>
                <td>{{ d.volumeMl }} ml</td>
                <td><span class="badge" [ngClass]="badgeStatut(d)">{{ statutLabel(d) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DonneurHistoriqueComponent implements OnInit {
  dons: Don[] = [];
  stats: DonStatistiques | null = null;
  labelGroupe = labelGroupe;

  constructor(private donService: DonService) {}

  ngOnInit(): void {
    this.donService.mesDons().subscribe(d => this.dons = d);
    this.donService.mesStatistiques().subscribe(s => this.stats = s);
  }

  volumeTotal(): number {
    return this.dons
      .filter(d => d.statut === 'REALISE')
      .reduce((sum, d) => sum + (d.volumeMl ?? 0), 0);
  }

  statutLabel(d: Don): string { return LABELS_STATUT_DON[d.statut] ?? d.statut; }

  badgeStatut(d: Don): string {
    switch (d.statut) {
      case 'REALISE': return 'badge-good';
      case 'ANNULE': return 'badge-critical';
      case 'REPORTE': return 'badge-warning';
      default: return 'badge-neutral';
    }
  }
}
