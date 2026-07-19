import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { apiError } from '../../core/interceptors/jwt.interceptor';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="auth-logo">🩸</div>
        <h1>FasoSang</h1>
        <p class="muted">Plateforme de gestion intelligente des dons de sang</p>

        <div class="alert alert-error" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-field">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" placeholder="vous@exemple.bf" autocomplete="email">
          </div>
          <div class="form-field">
            <label for="motDePasse">Mot de passe</label>
            <input id="motDePasse" type="password" formControlName="motDePasse" placeholder="••••••••" autocomplete="current-password">
          </div>
          <button class="btn w-full" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Connexion…' : 'Se connecter' }}
          </button>
        </form>

        <p class="mt-1 muted" style="text-align:center">
          Pas encore de compte ? <a routerLink="/inscription">Créer un compte</a>
        </p>
        <p class="muted" style="text-align:center; margin-top:.4rem">
          <a routerLink="/accueil">← Retour à l'accueil</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: linear-gradient(160deg, #fdecec 0%, #fcfcfb 60%); padding: 1rem; }
    .auth-card { width: 100%; max-width: 400px; text-align: center; }
    .auth-logo { font-size: 2.5rem; }
    form { text-align: left; margin-top: 1rem; }
    .w-full { width: 100%; justify-content: center; }
  `]
})
export class LoginComponent {
  loading = false;
  error = '';

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required]
  });

  constructor(private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => this.router.navigate([this.auth.homeFor(res.role)]),
      error: (err) => {
        this.error = apiError(err, 'Email ou mot de passe incorrect');
        this.loading = false;
      }
    });
  }
}
