import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

/**
 * Agrega Authorization: Basic a cada llamada a la API cuando hay sesión.
 * Si el backend responde 401 con una sesión activa (credenciales ya inválidas), la cierra.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL) || req.headers.has('Authorization')) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);
  const header = auth.authHeader();
  const outgoing = header ? req.clone({ setHeaders: { Authorization: header } }) : req;

  return next(outgoing).pipe(
    catchError(err => {
      if (err instanceof HttpErrorResponse && err.status === 401 && header) {
        auth.logout();
        router.navigate(['/cuenta']);
      }
      return throwError(() => err);
    }),
  );
};
