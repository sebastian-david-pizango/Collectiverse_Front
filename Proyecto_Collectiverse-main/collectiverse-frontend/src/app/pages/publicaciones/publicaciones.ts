import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { Product, Publication, PublicationType } from '../../core/models';
import { PublicationService } from '../../core/publication.service';
import { PublicationCard } from '../../shared/publication-card/publication-card';

@Component({
  selector: 'app-publicaciones',
  imports: [RouterLink, PublicationCard],
  templateUrl: './publicaciones.html',
})
export class PublicacionesPage {
  private readonly pubSvc = inject(PublicationService);
  protected readonly auth = inject(AuthService);

  /** Se descargan una sola vez; los filtros se aplican en el cliente (el backend no tiene /search). */
  private readonly all = signal<Publication[]>([]);
  protected readonly products = signal<Map<number, Product>>(new Map());
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly warning = signal<string | null>(null);

  protected readonly username = signal('');          // texto del input
  private readonly appliedUser = signal('');         // se aplica al pulsar "Buscar"
  protected readonly typeFilter = signal<'' | PublicationType>('');

  protected readonly publications = computed(() => {
    const user = this.appliedUser().trim().toLowerCase();
    const type = this.typeFilter();
    return this.all().filter(
      p => p.status && (!user || p.username.toLowerCase().includes(user)) && (!type || p.type === type),
    );
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.pubSvc.loadAll().subscribe({
      next: ({ publications, products }) => {
        this.all.set(publications);
        this.products.set(products);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(errorMessage(err));
        this.all.set([]);
        this.loading.set(false);
      },
    });
  }

  protected onSearch(event: Event): void {
    event.preventDefault();
    this.appliedUser.set(this.username());
  }

  protected clearFilters(): void {
    this.username.set('');
    this.appliedUser.set('');
    this.typeFilter.set('');
  }

  protected onTypeFilter(value: string): void {
    this.typeFilter.set(value as '' | PublicationType);
  }
}
