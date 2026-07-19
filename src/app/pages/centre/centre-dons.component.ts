import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CampagneService, CentreService, DonService, DonneurService } from '../../core/services/api.services';
import {
  Campagne, Centre, Don, DonRequest, Donneur, Eligibilite,
  LABELS_STATUT_DON, StatutDon, labelGroupe
} from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-centre-dons',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Enregistrement des dons</h1>
        <button class="btn" (click)="formVisible = true" *ngIf="!formVisible">+ Enregistrer un don</button>
      </div>

      <div class="alert alert-success" *ngIf="success">{{ success }}</div>
      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <!-- Formulaire -->
      <form class="card" [formGroup]="form" (ngSubmit)="submit()" *ngIf="formVisible">
        <h2 class="card-title">Nouveau don</h2>

        <div class="form-row">
          <div style="grid-column: span 2">
            <label>Donneur *</label>
            <select formControlName="donneurId" (change)="verifierEligibilite()">
              <option [ngValue]="null" disabled>Choisir un donneur…</option>
              <option *ngFor="let d of donneurs" [ngValue]="d.id">
                {{ d.nom }} {{ d.prenom }} — {{ labelGroupe(d.groupeSanguin) }} ({{ d.email }})
              </option>
            </select>
          </div>
          <div>
            <label>Campagne (optionnel)</label>
            <select formControlName="campagneId">
              <option [ngValue]="null">Aucune</option>
              <option *ngFor="let c of campagnes" [ngValue]="c.id">{{ c.titre }}</option>
            </select>
          </div>
        </div>

        <div class="alert" *ngIf="eligibilite"
             [class.alert-success]="eligibilite.peutDonner" [class.alert-error]="!eligibilite.peutDonner">
          <strong>{{ eligibilite.peutDonner ? '✅ Donneur éligible' : '⛔ Donneur non éligible' }}</strong>
          <ul style="margin:.3rem 0 0; padding-left:1.1rem" *ngIf="!eligibilite.peutDonner">
            <li *ngFor="let m of motifs()">{{ m }}</li>
          </ul>
        </div>

        <h3 class="section">Paramètres du don</h3>
        <div class="form-row">
          <div><label>Volume (ml)</label><input type="number" formControlName="volumeMl" min="200" max="500"></div>
          <div><label>Tension systolique</label><input type="number" formControlName="pressionSystolique"></div>
          <div><label>Tension diastolique</label><input type="number" formControlName="pressionDiastolique"></div>
          <div><label>Pouls (bpm)</label><input type="number" formControlName="pouls"></div>
        </div>
        <div class="form-row">
          <div><label>Température (°C)</label><input type="number" step="0.1" formControlName="temperature"></div>
          <div><label>Hémoglobine (g/dL)</label><input type="number" step="0.1" formControlName="tauxHemoglobine"></div>
        </div>
        <div class="form-field">
          <label>Observations</label>
          <textarea rows="2" formControlName="observations"></textarea>
        </div>

        <div style="display:flex; gap:.6rem">
          <button class="btn" type="submit" [disabled]="form.invalid || loading || eligibilite?.peutDonner === false">
            {{ loading ? 'Enregistrement…' : 'Enregistrer le don' }}
          </button>
          <button class="btn btn-ghost" type="button" (click)="formVisible = false">Annuler</button>
        </div>
      </form>

      <!-- Liste -->
      <div class="card mt-1">
        <h2 class="card-title">Dons du centre</h2>
        <div class="empty" *ngIf="dons.length === 0">Aucun don enregistré.</div>
        <div class="table-wrap" *ngIf="dons.length > 0">
          <table class="data">
            <thead>
              <tr><th>Date</th><th>Donneur</th><th>Groupe</th><th>Volume</th><th>Campagne</th><th>Statut</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of dons">
                <td>{{ d.dateDon | date:'dd/MM/yy HH:mm' }}</td>
                <td>{{ d.donneurNom }} {{ d.donneurPrenom }}</td>
                <td><span class="badge badge-sang">{{ labelGroupe(d.groupeSanguin) }}</span></td>
                <td>{{ d.volumeMl }} ml</td>
                <td>{{ d.campagneTitre || '—' }}</td>
                <td><span class="badge" [ngClass]="badgeStatut(d.statut)">{{ statutLabel(d.statut) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`.section { font-size:.85rem; text-transform:uppercase; letter-spacing:.05em; color:var(--text-muted); margin:1rem 0 .6rem; }`]
})
export class CentreDonsComponent implements OnInit {
  dons: Don[] = [];
  donneurs: Donneur[] = [];
  campagnes: Campagne[] = [];
  centre: Centre | null = null;
  eligibilite: Eligibilite | null = null;
  formVisible = false;
  loading = false;
  success = '';
  error = '';
  labelGroupe = labelGroupe;

  private fb = inject(FormBuilder);

  form = this.fb.group({
    donneurId: [null as number | null, Validators.required],
    campagneId: [null as number | null],
    volumeMl: [450],
    pressionSystolique: [null as number | null],
    pressionDiastolique: [null as number | null],
    pouls: [null as number | null],
    temperature: [null as number | null],
    tauxHemoglobine: [null as number | null],
    observations: ['']
  });

  constructor(
    private donService: DonService,
    private donneurService: DonneurService,
    private campagneService: CampagneService,
    private centreService: CentreService
  ) {}

  ngOnInit(): void {
    this.centreService.me().subscribe(c => {
      this.centre = c;
      this.reloadDons();
    });
    this.donneurService.getAll().subscribe(d => this.donneurs = d);
    this.campagneService.mesCampagnes().subscribe(c =>
      this.campagnes = c.filter(x => x.statut === 'EN_COURS' || x.statut === 'PLANIFIEE'));
  }

  reloadDons(): void {
    if (!this.centre) return;
    this.donService.parCentre(this.centre.id).subscribe(d =>
      this.dons = d.sort((a, b) => b.dateDon.localeCompare(a.dateDon)));
  }

  verifierEligibilite(): void {
    this.eligibilite = null;
    const id = this.form.controls.donneurId.value;
    if (id) this.donService.eligibilite(id).subscribe(e => this.eligibilite = e);
  }

  motifs(): string[] { return Object.values(this.eligibilite?.motifs ?? {}); }

  submit(): void {
    if (this.form.invalid || !this.centre) return;
    const v = this.form.getRawValue();
    const request: DonRequest = {
      donneurId: v.donneurId as number,
      centreId: this.centre.id,
      campagneId: v.campagneId,
      volumeMl: v.volumeMl,
      pressionSystolique: v.pressionSystolique,
      pressionDiastolique: v.pressionDiastolique,
      pouls: v.pouls,
      temperature: v.temperature,
      tauxHemoglobine: v.tauxHemoglobine,
      observations: v.observations || null
    };
    this.loading = true;
    this.success = '';
    this.error = '';
    this.donService.create(request).subscribe({
      next: () => {
        this.success = 'Don enregistré avec succès.';
        this.loading = false;
        this.formVisible = false;
        this.eligibilite = null;
        this.form.reset({ volumeMl: 450 });
        this.reloadDons();
      },
      error: (err) => { this.error = apiError(err); this.loading = false; }
    });
  }

  statutLabel(s: StatutDon): string { return LABELS_STATUT_DON[s]; }
  badgeStatut(s: StatutDon): string {
    switch (s) {
      case 'REALISE': return 'badge-good';
      case 'ANNULE': return 'badge-critical';
      case 'REPORTE': return 'badge-warning';
      default: return 'badge-neutral';
    }
  }
}
