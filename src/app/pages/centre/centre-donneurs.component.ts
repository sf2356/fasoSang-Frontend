import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DonneurService } from '../../core/services/api.services';
import { Donneur, GROUPES_SANGUINS, GroupeSanguin, labelGroupe } from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';
import { BarChartComponent, BarDatum } from '../../shared/bar-chart.component';

type ModeRecherche = 'groupe' | 'localite';

@Component({
  selector: 'app-centre-donneurs',
  standalone: true,
  imports: [CommonModule, FormsModule, BarChartComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Recherche de donneurs</h1>
      </div>

      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <div class="card">
        <div class="tabs">
          <button [class.on]="mode === 'groupe'" (click)="setMode('groupe')">🩸 Par groupe sanguin</button>
          <button [class.on]="mode === 'localite'" (click)="setMode('localite')">📍 Par localité</button>
        </div>

        <!-- Par groupe -->
        <div *ngIf="mode === 'groupe'" class="filtres">
          <div>
            <label>Groupe sanguin</label>
            <select [(ngModel)]="groupe" (ngModelChange)="rechercher()">
              <option value="" disabled>Choisir…</option>
              <option *ngFor="let g of groupes" [value]="g.value">{{ g.label }}</option>
            </select>
          </div>
          <label class="check">
            <input type="checkbox" [(ngModel)]="compatiblesSeulement" (ngModelChange)="rechercher()">
            Éligibles au don uniquement
          </label>
        </div>

        <!-- Par localité -->
        <div *ngIf="mode === 'localite'" class="filtres">
          <div><label>Région</label><input [(ngModel)]="region" placeholder="Centre"></div>
          <div><label>Province</label><input [(ngModel)]="province" placeholder="Kadiogo"></div>
          <div><label>Ville</label><input [(ngModel)]="ville" placeholder="Ouagadougou"></div>
          <div><label>Commune</label><input [(ngModel)]="commune" placeholder="Ouagadougou"></div>
          <button class="btn btn-sm" (click)="rechercher()">Rechercher</button>
        </div>
      </div>

      <div class="grid-2 mt-1" *ngIf="mode === 'localite' && repartitionRegion.length > 0">
        <div class="card">
          <h2 class="card-title">Donneurs par région</h2>
          <app-bar-chart [data]="repartitionRegion" ariaLabel="Répartition des donneurs par région"></app-bar-chart>
        </div>
      </div>

      <div class="card mt-1">
        <h2 class="card-title">Résultats <span class="muted" *ngIf="cherche">({{ resultats.length }})</span></h2>
        <div class="empty" *ngIf="!cherche">Choisissez un critère de recherche.</div>
        <div class="empty" *ngIf="cherche && resultats.length === 0">Aucun donneur trouvé.</div>
        <div class="table-wrap" *ngIf="resultats.length > 0">
          <table class="data">
            <thead>
              <tr><th>Nom</th><th>Groupe</th><th>Contact</th><th>Localité</th><th>Dernier don</th><th>Disponible</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of resultats">
                <td><strong>{{ d.nom }} {{ d.prenom }}</strong></td>
                <td><span class="badge badge-sang">{{ labelGroupe(d.groupeSanguin) }}</span></td>
                <td>{{ d.telephone }}<br><span class="muted">{{ d.email }}</span></td>
                <td>{{ localite(d) }}</td>
                <td>{{ d.dernierDon ? (d.dernierDon | date:'dd/MM/yyyy') : 'Jamais' }}</td>
                <td>
                  <span class="badge" [ngClass]="d.disponible ? 'badge-good' : 'badge-neutral'">
                    {{ d.disponible ? 'Oui' : 'Non' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tabs { display: flex; gap: .5rem; margin-bottom: 1rem; }
    .tabs button { padding: .5rem 1rem; border: 1px solid var(--border); background: #fff; border-radius: 8px;
      font-weight: 700; cursor: pointer; font-size: .9rem; }
    .tabs button.on { border-color: var(--rouge); background: var(--rouge-pale); color: var(--rouge); }
    .filtres { display: flex; gap: 1rem; align-items: flex-end; flex-wrap: wrap; }
    .filtres > div { min-width: 180px; }
    .check { display: flex; align-items: center; gap: .4rem; font-size: .9rem; margin-bottom: .5rem; }
    .check input { width: auto; }
  `]
})
export class CentreDonneursComponent implements OnInit {
  mode: ModeRecherche = 'groupe';
  groupe = '';
  compatiblesSeulement = false;
  region = ''; province = ''; ville = ''; commune = '';
  resultats: Donneur[] = [];
  repartitionRegion: BarDatum[] = [];
  cherche = false;
  error = '';
  groupes = GROUPES_SANGUINS;
  labelGroupe = labelGroupe;

  constructor(private donneurService: DonneurService) {}

  ngOnInit(): void {
    this.donneurService.repartitionParRegion().subscribe({
      next: (r) => this.repartitionRegion = Object.entries(r)
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value),
      error: () => { /* silencieux : simple graphique complémentaire */ }
    });
  }

  setMode(m: ModeRecherche): void {
    this.mode = m;
    this.resultats = [];
    this.cherche = false;
    this.error = '';
  }

  rechercher(): void {
    this.error = '';
    if (this.mode === 'groupe') {
      if (!this.groupe) return;
      const g = this.groupe as GroupeSanguin;
      const call = this.compatiblesSeulement
        ? this.donneurService.compatibles(g)
        : this.donneurService.rechercheParGroupe(g);
      call.subscribe({
        next: (d) => { this.resultats = d; this.cherche = true; },
        error: (err) => this.error = apiError(err)
      });
    } else {
      this.donneurService.rechercheParLocalite({
        region: this.region, province: this.province, ville: this.ville, commune: this.commune
      }).subscribe({
        next: (d) => { this.resultats = d; this.cherche = true; },
        error: (err) => this.error = apiError(err)
      });
    }
  }

  localite(d: Donneur): string {
    return [d.commune, d.ville, d.province, d.region].filter(Boolean).join(', ') || '—';
  }
}
