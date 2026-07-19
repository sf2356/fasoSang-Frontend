import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BesoinUrgentService, DonneurService } from '../../core/services/api.services';
import {
  BesoinUrgent, BesoinUrgentRequest, Donneur, GROUPES_SANGUINS, GroupeSanguin,
  LABELS_URGENCE, NiveauUrgence, labelGroupe
} from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-centre-besoins',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Besoins urgents</h1>
        <button class="btn" (click)="formVisible = true" *ngIf="!formVisible">🚨 Publier un besoin urgent</button>
      </div>

      <div class="alert alert-success" *ngIf="success">{{ success }}</div>
      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <!-- Formulaire -->
      <form class="card" [formGroup]="form" (ngSubmit)="submit()" *ngIf="formVisible">
        <h2 class="card-title">Nouveau besoin urgent</h2>
        <p class="muted" style="margin-top:-.5rem">
          Les donneurs compatibles et éligibles seront automatiquement notifiés (application + email).
        </p>
        <div class="form-row">
          <div>
            <label>Groupe sanguin *</label>
            <select formControlName="groupeSanguin">
              <option value="" disabled>Choisir…</option>
              <option *ngFor="let g of groupes" [value]="g.value">{{ g.label }}</option>
            </select>
          </div>
          <div>
            <label>Quantité (unités) *</label>
            <input type="number" formControlName="quantiteNecessaire" min="1">
          </div>
          <div>
            <label>Niveau d'urgence *</label>
            <select formControlName="urgence">
              <option value="NORMAL">Normal</option>
              <option value="ELEVE">Élevé</option>
              <option value="CRITIQUE">Critique</option>
            </select>
          </div>
          <div>
            <label>Expire le *</label>
            <input type="datetime-local" formControlName="dateExpiration">
          </div>
        </div>
        <div class="form-field">
          <label>Description</label>
          <textarea rows="2" formControlName="description" placeholder="Contexte, service demandeur…"></textarea>
        </div>
        <div style="display:flex; gap:.6rem">
          <button class="btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Publication…' : 'Publier et notifier les donneurs' }}
          </button>
          <button class="btn btn-ghost" type="button" (click)="formVisible = false">Annuler</button>
        </div>

        <div class="alert alert-info mt-1" *ngIf="apercu() as g">
          {{ compatiblesCount === null ? 'Recherche des donneurs compatibles…' :
             compatiblesCount + ' donneur(s) ' + g + ' éligible(s) seront notifiés.' }}
        </div>
      </form>

      <!-- Liste -->
      <div class="card mt-1">
        <h2 class="card-title">Besoins urgents actifs du centre</h2>
        <div class="empty" *ngIf="besoins.length === 0">Aucun besoin urgent actif.</div>
        <div class="table-wrap" *ngIf="besoins.length > 0">
          <table class="data">
            <thead>
              <tr><th>Groupe</th><th>Quantité</th><th>Urgence</th><th>Créé le</th><th>Expire le</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of besoins">
                <td><span class="badge badge-sang">{{ labelGroupe(b.groupeSanguin) }}</span></td>
                <td>{{ b.quantiteNecessaire }} unité(s)</td>
                <td><span class="badge" [ngClass]="badgeUrgence(b.urgence)">{{ urgenceLabel(b.urgence) }}</span></td>
                <td>{{ b.dateCreation | date:'dd/MM/yy HH:mm' }}</td>
                <td>{{ b.dateExpiration | date:'dd/MM/yy HH:mm' }}</td>
                <td><button class="btn btn-outline btn-sm" (click)="desactiver(b)">Clôturer</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class CentreBesoinsComponent implements OnInit {
  besoins: BesoinUrgent[] = [];
  formVisible = false;
  loading = false;
  success = '';
  error = '';
  groupes = GROUPES_SANGUINS;
  labelGroupe = labelGroupe;
  compatiblesCount: number | null = null;

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    groupeSanguin: ['', Validators.required],
    quantiteNecessaire: [1, [Validators.required, Validators.min(1)]],
    urgence: ['NORMAL' as NiveauUrgence, Validators.required],
    dateExpiration: ['', Validators.required],
    description: ['']
  });

  constructor(
    private besoinService: BesoinUrgentService,
    private donneurService: DonneurService
  ) {}

  ngOnInit(): void {
    this.reload();
    this.form.controls.groupeSanguin.valueChanges.subscribe(g => {
      this.compatiblesCount = null;
      if (g) {
        this.donneurService.compatibles(g as GroupeSanguin).subscribe({
          next: (d: Donneur[]) => this.compatiblesCount = d.length,
          error: () => this.compatiblesCount = null
        });
      }
    });
  }

  apercu(): string | null {
    const g = this.form.controls.groupeSanguin.value;
    return g ? labelGroupe(g as GroupeSanguin) : null;
  }

  reload(): void {
    this.besoinService.duCentre().subscribe(b => this.besoins = b);
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const request: BesoinUrgentRequest = {
      groupeSanguin: v.groupeSanguin as GroupeSanguin,
      quantiteNecessaire: v.quantiteNecessaire,
      urgence: v.urgence,
      dateExpiration: v.dateExpiration,
      description: v.description || null
    };
    this.loading = true;
    this.success = '';
    this.error = '';
    this.besoinService.create(request).subscribe({
      next: () => {
        this.success = 'Besoin urgent publié — les donneurs compatibles ont été notifiés.';
        this.loading = false;
        this.formVisible = false;
        this.form.reset({ groupeSanguin: '', quantiteNecessaire: 1, urgence: 'NORMAL', dateExpiration: '', description: '' });
        this.reload();
      },
      error: (err) => { this.error = apiError(err); this.loading = false; }
    });
  }

  desactiver(b: BesoinUrgent): void {
    if (!confirm(`Clôturer le besoin ${labelGroupe(b.groupeSanguin)} ?`)) return;
    this.besoinService.desactiver(b.id).subscribe({
      next: () => { this.success = 'Besoin urgent clôturé.'; this.reload(); },
      error: (err) => this.error = apiError(err)
    });
  }

  urgenceLabel(u: NiveauUrgence): string { return LABELS_URGENCE[u]; }
  badgeUrgence(u: NiveauUrgence): string {
    switch (u) {
      case 'CRITIQUE': return 'badge-critical';
      case 'ELEVE': return 'badge-serious';
      default: return 'badge-neutral';
    }
  }
}
