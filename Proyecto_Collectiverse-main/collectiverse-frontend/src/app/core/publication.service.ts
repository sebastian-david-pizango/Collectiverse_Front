import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { API_URL } from './api';
import { ApiPublication, Product, Publication, PublicationRequest, PublicationType } from './models';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class PublicationService {
  private readonly http = inject(HttpClient);
  private readonly productSvc = inject(ProductService);
  private readonly url = `${API_URL}/publication`;

  /**
   * GET /api/publication + productos (para nombre, categoría, precio e imágenes).
   * El backend no tiene /search ni /by-type: las pantallas filtran en el cliente.
   */
  loadAll(): Observable<{ publications: Publication[]; products: Map<number, Product> }> {
    return forkJoin({
      pubs: this.http.get<ApiPublication[]>(this.url),
      products: this.productSvc.mapById(),
    }).pipe(
      map(({ pubs, products }) => ({
        products,
        publications: pubs.map<Publication>(p => ({
          ...p,
          type: p.type as PublicationType,
          productName: products.get(p.idProduct)?.name ?? `Producto #${p.idProduct}`,
          categoryName: products.get(p.idProduct)?.categoryName ?? '—',
        })),
      })),
    );
  }

  /** POST /api/publication (requiere sesión; el dueño sale de la sesión, no del body) */
  create(body: PublicationRequest): Observable<ApiPublication> {
    return this.http.post<ApiPublication>(this.url, body);
  }
}
