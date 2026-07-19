import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DonneurService } from '../../core/services/api.services';
import { Donneur, DonneurUpdateRequest, GROUPES_SANGUINS, labelGroupe } from '../../core/models';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-donneur-profil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Mon profil</h1>
        <span class="badge badge-sang" style="font-size:1rem" *ngIf="donneur">{{ labelGroupe(donneur.groupeSanguin) }}</span>
      </div>

      <div class="alert alert-success" *ngIf="success">{{ success }}</div>
      <div class="alert alert-error" *ngIf="error">{{ error }}</div>

      <form class="card" [formGroup]="form" (ngSubmit)="submit()" *ngIf="donneur">
        <h2 class="card-title">Identité</h2>
        <div class="form-row">
          <div><label>Nom *</label><input formControlName="nom"></div>
          <div><label>Prénom *</label><input formControlName="prenom"></div>
          <div><label>Téléphone *</label><input formControlName="telephone"></div>
        </div>

        <h2 class="card-title mt-1">Données médicales</h2>
        <div class="form-row">
          <div>
            <label>Groupe sanguin</label>
            <select formControlName="groupeSanguin">
              <option *ngFor="let g of groupes" [value]="g.value">{{ g.label }}</option>
            </select>
          </div>
          <div><label>Poids (kg)</label><input type="number" formControlName="poids" min="50"></div>
          <div><label>Date de naissance</label><input type="date" formControlName="dateNaissance"></div>
        </div>

        <h2 class="card-title mt-1">Localisation</h2>
        <div class="form-row">
          <div><label>Région</label><input formControlName="region"></div>
          <div><label>Province</label><input formControlName="province"></div>
          <div><label>Ville</label><input formControlName="ville"></div>
          <div><label>Commune</label><input formControlName="commune"></div>
        </div>
        <div class="form-field"><label>Adresse</label><input formControlName="adresse"></div>
        <button type="button" class="btn btn-outline btn-sm" (click)="geolocaliser()">📍 {{ geoStatus || 'Mettre à jour ma position GPS' }}</button>

        <div class="mt-1">
          <button class="btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Enregistrement…' : 'Enregistrer les modifications' }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class DonneurProfilComponent implements OnInit {
  donneur: Donneur | null = null;
  loading = false;
  success = '';
  error = '';
  geoStatus = '';
  groupes = GROUPES_SANGUINS;
  labelGroupe = labelGroupe;
  private latitude: number | null = null;
  private longitude: number | null = null;

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    telephone: ['', [Validators.required, Validators.pattern(/^[0-9]{8,}$/)]],
    groupeSanguin: [''],
    poids: [null as number | null],
    dateNaissance: [''],
    region: [''], province: [''], ville: [''], commune: [''], adresse: ['']
  });

  constructor(private donneurService: DonneurService) {}

  ngOnInit(): void {
    this.donneurService.me().subscribe(d => {
      this.donneur = d;
      this.latitude = d.latitude;
      this.longitude = d.longitude;
      this.form.patchValue({
        nom: d.nom, prenom: d.prenom, telephone: d.telephone,
        groupeSanguin: d.groupeSanguin, poids: d.poids,
        dateNaissance: d.dateNaissance,
        region: d.region ?? '', province: d.province ?? '',
        ville: d.ville ?? '', commune: d.commune ?? '', adresse: d.adresse ?? ''
      });
    });
  }

  geolocaliser(): void {
    if (!navigator.geolocation) { this.geoStatus = 'GPS non disponible'; return; }
    this.geoStatus = 'Localisation…';
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.latitude = pos.coords.latitude;
        this.longitude = pos.coords.longitude;
        this.geoStatus = `Position enregistrée (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
      },
      () => { this.geoStatus = 'Position refusée'; }
    );
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const request: DonneurUpdateRequest = {
      nom: v.nom, prenom: v.prenom, telephone: v.telephone,
      groupeSanguin: (v.groupeSanguin || undefined) as DonneurUpdateRequest['groupeSanguin'],
      poids: v.poids ?? undefined,
      dateNaissance: v.dateNaissance || undefined,
      latitude: this.latitude, longitude: this.longitude,
      region: v.region || null, province: v.province || null,
      ville: v.ville || null, commune: v.commune || null, adresse: v.adresse || null
    };
    this.loading = true;
    this.success = '';
    this.error = '';
    this.donneurService.updateMe(request).subscribe({
      next: (d) => { this.donneur = d; this.success = 'Profil mis à jour avec succès.'; this.loading = false; },
      error: (err) => { this.error = apiError(err); this.loading = false; }
    });
  }
}
