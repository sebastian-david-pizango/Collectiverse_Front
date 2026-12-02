import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, concatMap, forkJoin, from, map, toArray } from 'rxjs';
import { API_URL } from './api';
import { CatalogService } from './catalog.service';
import { ApiProduct, ApiProductImage, Product, ProductRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly catalog = inject(CatalogService);
  private readonly url = `${API_URL}/product`;
  private readonly imageUrl = `${API_URL}/product-image`;

  /**
   * GET /api/product devuelve solo ids. Aquí se cruza con categorías, colecciones e imágenes
   * para obtener nombres y galería (el backend no tiene endpoint con esos detalles).
   */
  list(): Observable<Product[]> {
    return forkJoin({
      products: this.http.get<ApiProduct[]>(this.url),
      images: this.http.get<ApiProductImage[]>(this.imageUrl),
      categories: this.catalog.listCategories(),
      collections: this.catalog.listCollections(),
    }).pipe(
      map(({ products, images, categories, collections }) => {
        const catName = new Map(categories.map(c => [c.id, c.name] as [number, string]));
        const colName = new Map(collections.map(c => [c.id, c.name] as [number, string]));
        return products
          .filter(p => p.status !== false)
          .map<Product>(p => ({
            id: p.id,
            categoryId: p.idCategory,
            categoryName: catName.get(p.idCategory) ?? '—',
            collectionId: p.idCollection ?? null,
            collectionName: p.idCollection != null ? (colName.get(p.idCollection) ?? null) : null,
            name: p.name,
            stock: p.stock,
            price: p.price,
            images: images
              .filter(i => i.idProduct === p.id && i.status !== false)
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              .map(i => ({ id: i.id, url: i.url, order: i.order })),
            status: p.status,
          }));
      }),
    );
  }

  /** Productos indexados por id: sirve para cruzarlos con publication.idProduct */
  mapById(): Observable<Map<number, Product>> {
    return this.list().pipe(
      map(list => new Map<number, Product>(list.map(p => [p.id, p] as [number, Product]))),
    );
  }

  /** POST /api/product (requiere sesión). Las imágenes se suben aparte con addImages(). */
  create(body: ProductRequest): Observable<ApiProduct> {
    return this.http.post<ApiProduct>(this.url, body);
  }

  /** POST /api/product-image, una por URL y en orden. */
  addImages(idProduct: number, urls: string[]): Observable<ApiProductImage[]> {
    return from(urls).pipe(
      concatMap((url, i) => this.http.post<ApiProductImage>(this.imageUrl, { idProduct, url, order: i + 1 })),
      toArray(),
    );
  }
}
