import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Supplier } from '../models/supplier.model';

interface ApiCollection<T> { data: T[] }

export interface SupplierFilters {
  search?:      string;
  active_only?: boolean;
}

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/suppliers`;

  getAll(filters: SupplierFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<ApiCollection<Supplier>>(this.url, { params });
  }

  getOne(id: number) {
    return this.http.get<{ data: Supplier }>(`${this.url}/${id}`);
  }

  create(payload: Partial<Supplier>) {
    return this.http.post<{ data: Supplier }>(this.url, payload);
  }

  update(id: number, payload: Partial<Supplier>) {
    return this.http.put<{ data: Supplier }>(`${this.url}/${id}`, payload);
  }

  toggleActive(id: number) {
    return this.http.patch<{ data: Supplier }>(`${this.url}/${id}/toggle-active`, {});
  }
}