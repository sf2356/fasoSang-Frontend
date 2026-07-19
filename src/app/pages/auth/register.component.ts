import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { apiError } from '../../core/interceptors/jwt.interceptor';
import { GROUPES_SANGUINS, InscriptionRequest, Role } from '../../core/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card card">
        <h1 style="text-align:center">Créer un compte</h1>

        <div class="tabs">
          <button type="button" [class.on]="role === 'DONNEUR'" (click)="setRole('DONNEUR')">🩸 Je suis donneur</button>
          <button type="button" [class.on]="role === 'CENTRE'" (click)="setRole('CENTRE')">🏥 Centre de collecte</button>
        </div>

        <div class="alert alert-error" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <h3 class="section">Informations du compte</h3>
          <div class="form-row">
            <div>
              <label>Nom *</label>
              <input formControlName="nom" placeholder="Ouédraogo">
            </div>
            <div>
              <label>Prénom *</label>
              <input formControlName="prenom" placeholder="Awa">
            </div>
          </div>
          <div class="form-row">
            <div>
              <label>Email *</label>
              <input type="email" formControlName="email" placeholder="vous@exemple.bf">
            </div>
            <div>
              <label>Téléphone *</label>
              <input formControlName="telephone" placeholder="70123456">
            </div>
          </div>
          <div class="form-field">
            <label>Mot de passe * <span class="muted">(8 caractères min.)</span></label>
            <input type="password" formControlName="motDePasse">
          </div>

          <ng-container *ngIf="role === 'DONNEUR'">
            <h3 class="section">Profil donneur</h3>
            <div class="form-row">
              <div>
                <label>Groupe sanguin *</label>
                <select formControlName="groupeSanguin">
                  <option value="" disabled>Choisir…</option>
                  <option *ngFor="let g of groupes" [value]="g.value">{{ g.label }}</option>
                </select>
              </div>
              <div>
                <label>Poids (kg) * <span class="muted">(50 min.)</span></label>
                <input type="number" formControlName="poids" min="50">
              </div>
              <div>
                <label>Date de naissance *</label>
                <input type="date" formControlName="dateNaissance">
              </div>
            </div>
          </ng-container>

          <ng-container *ngIf="role === 'CENTRE'">
            <h3 class="section">Informations du centre</h3>
            <div class="form-row">
              <div>
                <label>Nom du centre *</label>
                <input formControlName="nomCentre" placeholder="CNTS Ouagadougou">
              </div>
              <div>
                <label>Téléphone du centre</label>
                <input formControlName="telephoneCentre">
              </div>
            </div>
            <div class="form-field">
              <label>Adresse du centre *</label>
              <input formControlName="adresseCentre" placeholder="Avenue Kwamé N'Krumah">
            </div>
            <div class="form-field">
              <label>Email de contact</label>
              <input type="email" formControlName="emailContact">
            </div>
          </ng-container>

          <h3 class="section">Localisation</h3>
          <div class="form-row">
            <div>
              <label>Région</label>
              <input formControlName="region" placeholder="Centre">
            </div>
            <div>
              <label>Province</label>
              <input formControlName="province" placeholder="Kadiogo">
            </div>
          </div>
          <div class="form-row">
            <div>
              <label>Ville</label>
              <input formControlName="ville" placeholder="Ouagadougou">
            </div>
            <div>
              <label>Commune</label>
              <input formControlName="commune" placeholder="Ouagadougou">
            </div>
          </div>
          <div class="form-field">
            <label>Adresse</label>
            <input formControlName="adresse" placeholder="Secteur, rue…">
          </div>
          <button type="button" class="btn btn-outline btn-sm" (click)="geolocaliser()">
            📍 {{ geoStatus || 'Utiliser ma position GPS' }}
          </button>

          <button class="btn w-full mt-1" type="submit" [disabled]="loading">
            {{ loading ? 'Création…' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="mt-1 muted" style="text-align:center">
          Déjà inscrit ? <a routerLink="/connexion">Se connecter</a>
        </p>
        <p class="muted" style="text-align:center; margin-top:.4rem">
          <a routerLink="/accueil">← Retour à l'accueil</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height: 100vh; display: flex; align-items: flex-start; justify-content: center;
      background: linear-gradient(160deg, #fdecec 0%, #fcfcfb 60%); padding: 2rem 1rem; }
    .auth-card { width: 100%; max-width: 640px; }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; margin: 1rem 0; }
    .tabs button { padding: .6rem; border: 1px solid var(--border); background: #fff; border-radius: 8px;
      font-weight: 700; cursor: pointer; font-size: .92rem; }
    .tabs button.on { border-color: var(--rouge); background: var(--rouge-pale); color: var(--rouge); }
    .section { font-size: .85rem; text-transform: uppercase; letter-spacing: .05em;
      color: var(--text-muted); margin: 1.1rem 0 .6rem; }
    .w-full { width: 100%; justify-content: center; }
  `]
})
export class RegisterComponent {
  role: Role = 'DONNEUR';
  loading = false;
  error = '';
  geoStatus = '';
  groupes = GROUPES_SANGUINS;
  private latitude: number | null = null;
  private longitude: number | null = null;

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', [Validators.required, Validators.pattern(/^[0-9]{8,}$/)]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    groupeSanguin: [''],
    poids: [null as number | null],
    dateNaissance: [''],
    nomCentre: [''],
    adresseCentre: [''],
    telephoneCentre: [''],
    emailContact: [''],
    region: [''], province: [''], ville: [''], commune: [''], adresse: ['']
  });

  constructor(private auth: AuthService, private router: Router) {}

  setRole(r: Role): void { this.role = r; this.error = ''; }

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
    this.error = '';
    const v = this.form.getRawValue();

    if (!v.nom || !v.prenom || !v.email || !v.telephone || !v.motDePasse) {
      this.error = 'Veuillez remplir tous les champs obligatoires du compte.';
      return;
    }
    if (this.role === 'DONNEUR' && (!v.groupeSanguin || !v.poids || !v.dateNaissance)) {
      this.error = 'Groupe sanguin, poids et date de naissance sont obligatoires pour un donneur.';
      return;
    }
    if (this.role === 'CENTRE' && (!v.nomCentre || !v.adresseCentre)) {
      this.error = `Le nom et l'adresse du centre sont obligatoires.`;
      return;
    }

    const request: InscriptionRequest = {
      email: v.email, motDePasse: v.motDePasse, nom: v.nom, prenom: v.prenom,
      telephone: v.telephone, role: this.role,
      groupeSanguin: this.role === 'DONNEUR' ? (v.groupeSanguin as InscriptionRequest['groupeSanguin']) : null,
      poids: this.role === 'DONNEUR' ? v.poids : null,
      dateNaissance: this.role === 'DONNEUR' ? v.dateNaissance : null,
      nomCentre: this.role === 'CENTRE' ? v.nomCentre : null,
      adresseCentre: this.role === 'CENTRE' ? v.adresseCentre : null,
      telephoneCentre: this.role === 'CENTRE' ? v.telephoneCentre : null,
      emailContact: this.role === 'CENTRE' ? v.emailContact : null,
      latitude: this.latitude, longitude: this.longitude,
      adresse: v.adresse || null, region: v.region || null, province: v.province || null,
      ville: v.ville || null, commune: v.commune || null
    };

    this.loading = true;
    this.auth.register(request).subscribe({
      next: (res) => this.router.navigate([this.auth.homeFor(res.role)]),
      error: (err) => {
        this.error = apiError(err, 'Impossible de créer le compte');
        this.loading = false;
      }
    });
  }
}
