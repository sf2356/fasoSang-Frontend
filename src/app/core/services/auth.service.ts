import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse, InscriptionRequest, LoginRequest, Role } from '../models';

const TOKEN_KEY = 'fasosang_token';
const USER_KEY = 'fasosang_user';

export interface SessionUser { email: string; nom: string; prenom: string; role: Role; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = `${environment.apiUrl}/auth`;

  private readonly userSignal = signal<SessionUser | null>(this.restoreUser());
  readonly user = computed(() => this.userSignal());
  readonly isLoggedIn = computed(() => this.userSignal() !== null);

  constructor(private http: HttpClient, private router: Router) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.api}/login`, request).pipe(
      map(res => res.data),
      tap(auth => this.storeSession(auth))
    );
  }

  register(request: InscriptionRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.api}/register`, request).pipe(
      map(res => res.data),
      tap(auth => this.storeSession(auth))
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
    this.router.navigate(['/accueil']);
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get role(): Role | null {
    return this.userSignal()?.role ?? null;
  }

  /** Route d'accueil selon le rôle */
  homeFor(role: Role | null): string {
    switch (role) {
      case 'CENTRE': return '/centre';
      case 'ADMIN': return '/admin';
      case 'DONNEUR': return '/donneur';
      default: return '/connexion';
    }
  }

  private storeSession(auth: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, auth.token);
    const user: SessionUser = { email: auth.email, nom: auth.nom, prenom: auth.prenom, role: auth.role };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.userSignal.set(user);
  }

  private restoreUser(): SessionUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) as SessionUser : null;
    } catch {
      return null;
    }
  }
}
