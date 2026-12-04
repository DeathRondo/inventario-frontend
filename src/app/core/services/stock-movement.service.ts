import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { StockMovement } from '../models/stock-movement.model';

export interface MovementFilters {
  product_id?: number;
  type?:       string;
  user_id?:    number;
  date_from?:  string;
  date_to?:    string;
  per_page?:   number;
  page?:       number;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
}

@Injectable({ providedIn: 'root' })
export class StockMovementService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/stock-movements`;

  getAll(filters: MovementFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<PaginatedResponse<StockMovement>>(this.url, { params });
  }

  getOne(id: number) { return this.http.get<{ data: StockMovement }>(`${this.url}/${id}`); }

  create(payload: Partial<StockMovement>) {
    return this.http.post<{ data: StockMovement }>(this.url, payload);
  }
}