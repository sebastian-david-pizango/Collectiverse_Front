import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { Product, Publication, User } from '../../core/models';
import { PublicationService } from '../../core/publication.service';
import { PublicationCard } from '../../shared/publication-card/publication-card';

/** Login / Registro / Perfil en una sola pantalla (autenticación HTTP Basic real). */
@Component({
  selector: 'app-cuenta',
  imports: [ReactiveFormsModule, RouterLink, PublicationCard],
  templateUrl: './cuenta.html',
})
export class CuentaPage {
  protected readonly auth = inject(AuthService);
  private readonly pubSvc = inject(PublicationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(NonNullableFormBuilder);

  // ---- Login / Registro ----
  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly loginForm = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(50)]],
    password: ['', Validators.required],
  });

  // Mismas reglas que AuthController: username (máx. 50) y password (mín. 6)
  protected readonly registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(50), Validators.pattern(/^[A-Za-z0-9._-]+$/)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
  });

  // ---- Perfil ----
  protected readonly user = signal<User | null>(null);
  protected readonly myPublications = signal<Publication[]>([]);
  protected readonly products = signal<Map<number, Product>>(new Map());
  protected readonly profileLoading = signal(false);
  protected readonly profileError = signal<string | null>(null);

  constructor() {
    if (this.auth.isLoggedIn()) this.loadProfile();
  }

  protected setMode(m: 'login' | 'register'): void {
    this.mode.set(m);
    this.error.set(null);
  }

  protected login(): void {
    this.error.set(null);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { username, password } = this.loginForm.getRawValue();
    this.busy.set(true);
    this.auth.login(username, password).subscribe({
      next: () => this.afterSession(),
      error: err => this.fail(err, true),
    });
  }

  protected register(): void {
    this.error.set(null);
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    const { username, password } = this.registerForm.getRawValue();
    this.busy.set(true);
    this.auth.register(username, password).subscribe({
      next: () => this.afterSession(),
      error: err => this.fail(err, false),
    });
  }

  private fail(err: unknown, isLogin: boolean): void {
    this.busy.set(false);
    const is401 = (err as { status?: number })?.status === 401;
    this.error.set(isLogin && is401 ? 'Usuario o contraseña incorrectos' : errorMessage(err));
  }

  private afterSession(): void {
    this.busy.set(false);
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl && returnUrl.startsWith('/')) {
      this.router.navigateByUrl(returnUrl);
      return;
    }
    this.loadProfile();
  }

  protected loadProfile(): void {
    const me = this.auth.username();
    if (!me) return;
    this.profileLoading.set(true);
    this.profileError.set(null);

    forkJoin({ user: this.auth.me(), data: this.pubSvc.loadAll() }).subscribe({
      next: ({ user, data }) => {
        this.user.set(user);
        this.myPublications.set(data.publications.filter(p => p.status && p.username === me));
        this.products.set(data.products);
        this.profileLoading.set(false);
      },
      error: err => {
        this.profileError.set(errorMessage(err));
        this.profileLoading.set(false);
      },
    });
  }

  protected logout(): void {
    this.auth.logout();
    this.user.set(null);
    this.myPublications.set([]);
    this.loginForm.reset();
    this.registerForm.reset();
    this.mode.set('login');
  }

  protected invalid(form: 'login' | 'register', name: string): boolean {
    const c = (form === 'login' ? this.loginForm : this.registerForm).get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }
}
