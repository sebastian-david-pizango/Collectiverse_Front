// Tipos del frontend. Los "Api*" reflejan EXACTAMENTE lo que devuelve el backend (solo ids);
// "Product" y "Publication" son versiones enriquecidas (nombres, imágenes) que arman los servicios.

// ---------- Respuestas crudas del backend ----------
export interface ApiProduct {
  id: number;
  idCategory: number;
  idCollection: number | null;
  name: string;
  stock: number;
  price: number;
  status: boolean;
}
export interface ApiProductImage { id: number; idProduct: number; url: string; order: number | null; status: boolean; }

export type PublicationType = 'VENTA' | 'INTERCAMBIO';

export interface PublicationExchange {
  id: number;
  requestedName: string;
  description: string | null;
  quantity: number;
}

export interface ApiPublication {
  id: number;
  username: string;
  idProduct: number;
  title: string;
  description: string | null;
  type: string;
  state: string;
  date: string;
  exchanges: PublicationExchange[];
  status: boolean;
}

export interface Category { id: number; name: string; description: string | null; status: boolean; }
export interface Collection { id: number; idCategory: number; name: string; description: string | null; status: boolean; }

// ---------- Modelos enriquecidos (los que usan las pantallas) ----------
export interface ProductImage { id: number; url: string; order: number | null; }

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  collectionId: number | null;
  collectionName: string | null;
  name: string;
  stock: number;
  price: number;
  images: ProductImage[];
  status: boolean;
}

export interface Publication extends Omit<ApiPublication, 'type'> {
  type: PublicationType;
  productName: string;
  categoryName: string;
}

// ---------- Requests (el usuario NO viaja en el body: sale de la sesión Basic) ----------
export interface ProductRequest {
  idCategory: number;
  idCollection: number | null;
  name: string;
  stock: number;
  price: number;
}

export interface PublicationRequest {
  idProduct: number;
  title: string;
  description: string;
  type: PublicationType;
  state: string;
  exchanges: { requestedName: string; description: string; quantity: number }[];
}

export interface CategoryRequest { name: string; description: string; }
export interface CollectionRequest { idCategory: number; name: string; description: string; }

// ---------- Usuario (GET /api/me) ----------
export interface User { username: string; roles: string[]; }
