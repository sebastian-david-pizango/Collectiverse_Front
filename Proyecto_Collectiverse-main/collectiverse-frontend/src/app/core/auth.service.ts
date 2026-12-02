import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, switchMap, tap } from 'rxjs';
import { API_URL } from './api';
import { User } from './models';

interface Session { username: string; token: string; }

/**
 * Autenticación HTTP Basic contra Spring Security (el backend es stateless).
 * Guarda "usuario:clave" en base64 en sessionStorage (se borra al cerrar la pestaña) y el
 * interceptor lo agrega a cada petición. Login real: se valida con GET /api/me.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly KEY = 'collectiverse.session';

  private readonly _session = signal<Session | null>(this.restore());
  readonly username = computed(() => this._session()?.username ?? null);
  readonly isLoggedIn = computed(() => this._session() !== null);

  /** Valor del header Authorization, o null si no hay sesión. */
  authHeader(): string | null {
    const s = this._session();
    return s ? `Basic ${s.token}` : null;
  }

  /** Verifica las credenciales con GET /api/me; si son válidas inicia la sesión. */
  login(username: string, password: string): Observable<User> {
    const user = username.trim();
    const token = this.encode(`${user}:${password}`);
    return this.http
      .get<{ username: string; roles: string }>(`${API_URL}/me`, {
        headers: { Authorization: `Basic ${token}` }, // explícito: el interceptor no lo pisa
      })
      .pipe(
        tap(me => this.save({ username: me.username, token })),
        map(me => this.toUser(me)),
      );
  }

  /** POST /api/auth/register (siempre rol USER) y luego inicia sesión. */
  register(username: string, password: string): Observable<User> {
    const user = username.trim();
    return this.http
      .post<{ username: string }>(`${API_URL}/auth/register`, { username: user, password })
      .pipe(switchMap(() => this.login(user, password)));
  }

  /** GET /api/me con la sesión actual. */
  me(): Observable<User> {
    return this.http
      .get<{ username: string; roles: string }>(`${API_URL}/me`)
      .pipe(map(me => this.toUser(me)));
  }

  logout(): void {
    try { sessionStorage.removeItem(this.KEY); } catch { /* ignorar */ }
    this._session.set(null);
  }

  // El backend devuelve roles como "[ROLE_USER, ROLE_ADMIN]"
  private toUser(me: { username: string; roles: string }): User {
    const roles = String(me.roles ?? '')
      .replace(/[\[\]]/g, '')
      .split(',')
      .map(r => r.trim().replace(/^ROLE_/, ''))
      .filter(Boolean);
    return { username: me.username, roles };
  }

  // btoa solo admite Latin-1: se codifica en UTF-8 primero (contraseñas con tildes, ñ, etc.)
  private encode(text: string): string {
    const bytes = new TextEncoder().encode(text);
    return btoa(String.fromCharCode(...bytes));
  }

  private save(s: Session): void {
    try { sessionStorage.setItem(this.KEY, JSON.stringify(s)); } catch { /* solo en memoria */ }
    this._session.set(s);
  }

  private restore(): Session | null {
    try {
      const raw = sessionStorage.getItem(this.KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch { return null; }
  }
}
