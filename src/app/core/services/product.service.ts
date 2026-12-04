import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Product } from '../models/product.model';

interface PaginatedResponse<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
}

export interface ProductFilters {
  search?:      string;
  category_id?: number;
  low_stock?:   boolean;
  active_only?: boolean;
  sort_by?:     string;
  sort_dir?:    'asc' | 'desc';
  per_page?:    number;
  page?:        number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/products`;

  getAll(filters: ProductFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<PaginatedResponse<Product>>(this.url, { params });
  }

  getOne(id: number)    { return this.http.get<{ data: Product }>(`${this.url}/${id}`); }
  create(p: Partial<Product>) { return this.http.post<{ data: Product }>(this.url, p); }
  update(id: number, p: Partial<Product>) {
    return this.http.put<{ data: Product }>(`${this.url}/${id}`, p);
  }
  toggleActive(id: number) {
    return this.http.patch<{ data: Product }>(`${this.url}/${id}/toggle-active`, {});
  }
}