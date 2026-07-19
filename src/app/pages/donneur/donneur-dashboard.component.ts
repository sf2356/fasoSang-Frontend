import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BesoinUrgentService, CampagneService, DonService, DonneurService } from '../../core/services/api.services';
import { BesoinUrgent, Campagne, Donneur, Eligibilite, LABELS_URGENCE, labelGroupe } from '../../core/models';

@Component({
  selector: 'app-donneur-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Bonjour {{ donneur?.prenom }} 👋</h1>
          <p class="muted">Merci d'être donneur. Chaque don peut sauver jusqu'à 3 vies.</p>
        </div>
        <span class="badge badge-sang" style="font-size:1.05rem" *ngIf="donneur">
          {{ labelGroupe(donneur.groupeSanguin) }}
        </span>
      </div>

      <!-- Éligibilité -->
      <div class="card eligibilite" *ngIf="eligibilite"
           [class.ok]="eligibilite.peutDonner" [class.ko]="!eligibilite.peutDonner">
        <div class="elig-icon">{{ eligibilite.peutDonner ? '✅' : '⏳' }}</div>
        <div>
          <strong>{{ eligibilite.peutDonner ? 'Vous pouvez donner votre sang !' : 'Vous ne pouvez pas donner pour le moment' }}</strong>
          <ul class="motifs" *ngIf="!eligibilite.peutDonner">
            <li *ngFor="let m of motifs()">{{ m }}</li>
          </ul>
          <p class="muted" *ngIf="eligibilite.peutDonner" style="margin:.3rem 0 0">
            Rendez-vous dans un centre de collecte ou lors d'une campagne.
          </p>
        </div>
        <div class="spacer"></div>
        <button class="btn btn-outline btn-sm" (click)="basculerDisponibilite()" *ngIf="donneur">
          {{ donneur.disponible ? 'Me rendre indisponible' : 'Me rendre disponible' }}
        </button>
      </div>

      <div class="grid-2 mt-1">
        <!-- Besoins urgents -->
        <div class="card">
          <h2 class="card-title">🚨 Besoins urgents actifs</h2>
          <div class="empty" *ngIf="besoins.length === 0">Aucun besoin urgent pour le moment.</div>
          <div class="besoin" *ngFor="let b of besoins">
            <span class="badge badge-sang">{{ labelGroupe(b.groupeSanguin) }}</span>
            <div class="besoin-info">
              <strong>{{ b.centreNom }}</strong>
              <span class="muted">{{ b.quantiteNecessaire }} unité(s) — expire le {{ b.dateExpiration | date:'dd/MM/yyyy HH:mm' }}</span>
            </div>
            <span class="badge" [ngClass]="badgeUrgence(b)">{{ urgenceLabel(b) }}</span>
          </div>
        </div>

        <!-- Campagnes à venir -->
        <div class="card">
          <h2 class="card-title">📅 Campagnes à venir</h2>
          <div class="empty" *ngIf="campagnes.length === 0">Aucune campagne planifiée.</div>
          <div class="besoin" *ngFor="let c of campagnes">
            <div class="besoin-info">
              <strong>{{ c.titre }}</strong>
              <span class="muted">{{ c.lieu || c.centreNom }} — du {{ c.dateDebut | date:'dd/MM' }} au {{ c.dateFin | date:'dd/MM/yyyy' }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2 mt-1">
        <div class="stat-tile">
          <div class="stat-label">Mes dons réalisés</div>
          <div class="stat-value">{{ totalDons ?? '—' }}</div>
          <div class="stat-sub"><a routerLink="/donneur/historique">Voir l'historique →</a></div>
        </div>
        <div class="stat-tile">
          <div class="stat-label">Prochain don possible</div>
          <div class="stat-value" style="font-size:1.3rem">
            {{ donneur?.prochainDon ? (donneur?.prochainDon | date:'dd/MM/yyyy') : 'Dès maintenant' }}
          </div>
          <div class="stat-sub">Délai réglementaire : 3 mois entre deux dons</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .eligibilite { display: flex; gap: 1rem; align-items: center; border-left: 5px solid var(--status-good); }
    .eligibilite.ko { border-left-color: var(--status-warning); }
    .elig-icon { font-size: 1.8rem; }
    .motifs { margin: .35rem 0 0; padding-left: 1.1rem; color: var(--text-secondary); font-size: .9rem; }
    .besoin { display: flex; align-items: center; gap: .8rem; padding: .6rem 0; border-bottom: 1px solid var(--border); }
    .besoin:last-child { border-bottom: none; }
    .besoin-info { display: flex; flex-direction: column; gap: .1rem; font-size: .92rem; }
  `]
})
export class DonneurDashboardComponent implements OnInit {
  donneur: Donneur | null = null;
  eligibilite: Eligibilite | null = null;
  besoins: BesoinUrgent[] = [];
  campagnes: Campagne[] = [];
  totalDons: number | null = null;
  labelGroupe = labelGroupe;

  constructor(
    private donneurService: DonneurService,
    private donService: DonService,
    private besoinService: BesoinUrgentService,
    private campagneService: CampagneService
  ) {}

  ngOnInit(): void {
    this.donneurService.me().subscribe(d => this.donneur = d);
    this.donService.monEligibilite().subscribe(e => this.eligibilite = e);
    this.besoinService.actifs().subscribe(b => this.besoins = b.slice(0, 6));
    this.campagneService.aVenir().subscribe(c => this.campagnes = c.slice(0, 6));
    this.donService.mesStatistiques().subscribe(s => this.totalDons = s.totalDonsDonneur ?? 0);
  }

  motifs(): string[] {
    return Object.values(this.eligibilite?.motifs ?? {});
  }

  urgenceLabel(b: BesoinUrgent): string {
    return LABELS_URGENCE[b.urgence] ?? b.urgence;
  }

  badgeUrgence(b: BesoinUrgent): string {
    switch (b.urgence) {
      case 'CRITIQUE': return 'badge-critical';
      case 'ELEVE': return 'badge-serious';
      default: return 'badge-neutral';
    }
  }

  basculerDisponibilite(): void {
    if (!this.donneur) return;
    const cible = !this.donneur.disponible;
    this.donneurService.updateDisponibilite(cible).subscribe(() => {
      if (this.donneur) this.donneur.disponible = cible;
      this.donService.monEligibilite().subscribe(e => this.eligibilite = e);
    });
  }
}
