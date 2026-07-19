import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/** Ajoute le token JWT à chaque requête et déconnecte sur 401. */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token;

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/')) {
        auth.logout();
      }
      return throwError(() => err);
    })
  );
};

/** Extrait un message d'erreur lisible depuis la réponse API. */
export function apiError(err: unknown, fallback = 'Une erreur est survenue'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body?.data && typeof body.data === 'object') {
      const details = Object.values(body.data as Record<string, string>).join(' — ');
      if (details) return details;
    }
    if (typeof body?.message === 'string') return body.message;
    if (err.status === 0) return 'Impossible de joindre le serveur (API non démarrée ?)';
  }
  return fallback;
}
