import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CentreService } from '../../core/services/api.services';
import { Centre } from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-admin-centres',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Centres de collecte</h1>
      </div>

      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <div class="card">
        <div class="empty" *ngIf="centres.length === 0">Aucun centre enregistré.</div>
        <div class="table-wrap" *ngIf="centres.length > 0">
          <table class="data">
            <thead>
              <tr><th>Nom</th><th>Localité</th><th>Contact</th><th>Capacité</th><th>Statut</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of centres">
                <td><strong>{{ c.nom }}</strong><br><span class="muted">{{ c.adresse }}</span></td>
                <td>{{ localite(c) }}</td>
                <td>{{ c.telephone || '—' }}<br><span class="muted">{{ c.emailContact || '' }}</span></td>
                <td>{{ c.capaciteStockage ?? '—' }}</td>
                <td>
                  <span class="badge" [ngClass]="c.actif ? 'badge-good' : 'badge-neutral'">
                    {{ c.actif ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td>
                  <button class="btn btn-outline btn-sm" (click)="basculer(c)">
                    {{ c.actif ? 'Désactiver' : 'Activer' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminCentresComponent implements OnInit {
  centres: Centre[] = [];
  error = '';

  constructor(private centreService: CentreService) {}

  ngOnInit(): void {
    this.centreService.getTous().subscribe({
      next: (c) => this.centres = c,
      error: (err) => this.error = apiError(err)
    });
  }

  localite(c: Centre): string {
    return [c.ville, c.province, c.region].filter(Boolean).join(', ') || '—';
  }

  basculer(c: Centre): void {
    this.centreService.updateActif(c.id, !c.actif).subscribe({
      next: (maj) => c.actif = maj.actif,
      error: (err) => this.error = apiError(err)
    });
  }
}
