import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CampagneService } from '../../core/services/api.services';
import { Campagne, CampagneRequest, LABELS_STATUT_CAMPAGNE, StatutCampagne } from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-centre-campagnes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Gestion des campagnes</h1>
        <button class="btn" (click)="ouvrirFormulaire()" *ngIf="!formVisible">+ Nouvelle campagne</button>
      </div>

      <div class="alert alert-success" *ngIf="success">{{ success }}</div>
      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <!-- Formulaire -->
      <form class="card" [formGroup]="form" (ngSubmit)="submit()" *ngIf="formVisible">
        <h2 class="card-title">{{ enEdition ? 'Modifier la campagne' : 'Nouvelle campagne' }}</h2>
        <div class="form-row">
          <div style="grid-column: span 2">
            <label>Titre *</label>
            <input formControlName="titre" placeholder="Grande collecte de l'Université">
          </div>
          <div>
            <label>Objectif (nombre de dons)</label>
            <input type="number" formControlName="objectif" min="1">
          </div>
        </div>
        <div class="form-row">
          <div><label>Date de début *</label><input type="datetime-local" formControlName="dateDebut"></div>
          <div><label>Date de fin *</label><input type="datetime-local" formControlName="dateFin"></div>
          <div><label>Lieu</label><input formControlName="lieu" placeholder="Campus de Ouaga I"></div>
        </div>
        <div class="form-field">
          <label>Description</label>
          <textarea rows="3" formControlName="description"></textarea>
        </div>
        <div style="display:flex; gap:.6rem">
          <button class="btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Enregistrement…' : (enEdition ? 'Enregistrer' : 'Créer la campagne') }}
          </button>
          <button class="btn btn-ghost" type="button" (click)="fermerFormulaire()">Annuler</button>
        </div>
      </form>

      <!-- Liste -->
      <div class="card mt-1">
        <div class="empty" *ngIf="campagnes.length === 0">Aucune campagne. Créez votre première campagne de collecte !</div>
        <div class="table-wrap" *ngIf="campagnes.length > 0">
          <table class="data">
            <thead>
              <tr><th>Titre</th><th>Période</th><th>Lieu</th><th>Objectif</th><th>Dons</th><th>Statut</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of campagnes">
                <td><strong>{{ c.titre }}</strong></td>
                <td>{{ c.dateDebut | date:'dd/MM/yy HH:mm' }} → {{ c.dateFin | date:'dd/MM/yy HH:mm' }}</td>
                <td>{{ c.lieu || '—' }}</td>
                <td>{{ c.objectif ?? '—' }}</td>
                <td>{{ c.donneursEnregistres ?? 0 }}</td>
                <td>
                  <select class="statut-select" [value]="c.statut" (change)="changerStatut(c, $event)">
                    <option *ngFor="let s of statuts" [value]="s" [selected]="s === c.statut">{{ statutLabel(s) }}</option>
                  </select>
                </td>
                <td style="white-space:nowrap">
                  <button class="btn btn-ghost btn-sm" (click)="editer(c)">✏️</button>
                  <button class="btn btn-ghost btn-sm" (click)="supprimer(c)">🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`.statut-select { width: auto; padding: .25rem .4rem; font-size: .85rem; }`]
})
export class CentreCampagnesComponent implements OnInit {
  campagnes: Campagne[] = [];
  formVisible = false;
  enEdition: Campagne | null = null;
  loading = false;
  success = '';
  error = '';
  statuts: StatutCampagne[] = ['PLANIFIEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'];

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.maxLength(150)]],
    description: [''],
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required],
    lieu: [''],
    objectif: [null as number | null]
  });

  constructor(private campagneService: CampagneService) {}

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.campagneService.mesCampagnes().subscribe(c =>
      this.campagnes = c.sort((a, b) => b.dateDebut.localeCompare(a.dateDebut)));
  }

  ouvrirFormulaire(): void { this.formVisible = true; this.enEdition = null; this.form.reset(); }
  fermerFormulaire(): void { this.formVisible = false; this.enEdition = null; }

  editer(c: Campagne): void {
    this.enEdition = c;
    this.formVisible = true;
    this.form.patchValue({
      titre: c.titre, description: c.description ?? '',
      dateDebut: c.dateDebut?.substring(0, 16) ?? '',
      dateFin: c.dateFin?.substring(0, 16) ?? '',
      lieu: c.lieu ?? '', objectif: c.objectif
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const request: CampagneRequest = {
      titre: v.titre, description: v.description || null,
      dateDebut: v.dateDebut, dateFin: v.dateFin,
      lieu: v.lieu || null, objectif: v.objectif
    };
    this.loading = true;
    this.success = '';
    this.error = '';
    const call = this.enEdition
      ? this.campagneService.update(this.enEdition.id, request)
      : this.campagneService.create(request);
    call.subscribe({
      next: () => {
        this.success = this.enEdition ? 'Campagne mise à jour.' : 'Campagne créée avec succès.';
        this.loading = false;
        this.fermerFormulaire();
        this.reload();
      },
      error: (err) => { this.error = apiError(err); this.loading = false; }
    });
  }

  changerStatut(c: Campagne, event: Event): void {
    const statut = (event.target as HTMLSelectElement).value as StatutCampagne;
    this.campagneService.updateStatut(c.id, statut).subscribe({
      next: (maj) => { c.statut = maj.statut; this.success = `Statut de « ${c.titre} » mis à jour.`; },
      error: (err) => { this.error = apiError(err); this.reload(); }
    });
  }

  supprimer(c: Campagne): void {
    if (!confirm(`Supprimer la campagne « ${c.titre} » ?`)) return;
    this.campagneService.delete(c.id).subscribe({
      next: () => { this.success = 'Campagne supprimée.'; this.reload(); },
      error: (err) => this.error = apiError(err)
    });
  }

  statutLabel(s: StatutCampagne): string { return LABELS_STATUT_CAMPAGNE[s]; }
}
