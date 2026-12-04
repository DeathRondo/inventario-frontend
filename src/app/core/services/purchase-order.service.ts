import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PurchaseOrder } from '../models/purchase-order.model';

interface PaginatedResponse<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number; per_page: number };
}

export interface PurchaseOrderFilters {
  supplier_id?: number;
  status?:      string;
  per_page?:    number;
  page?:        number;
}

// Payload para crear una orden
export interface CreatePurchaseOrderPayload {
  supplier_id: number;
  expected_date?: string;
  notes?: string;
  items: {
    product_id: number;
    expected_qty: number;
    unit_price: number;
  }[];
}

// Payload para recibir mercancía
export interface ReceivePayload {
  movement_date?: string;
  items: { item_id: number; received_qty: number }[];
}

@Injectable({ providedIn: 'root' })
export class PurchaseOrderService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/purchase-orders`;

  getAll(filters: PurchaseOrderFilters = {}) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<PaginatedResponse<PurchaseOrder>>(this.url, { params });
  }

  getOne(id: number) {
    return this.http.get<{ data: PurchaseOrder }>(`${this.url}/${id}`);
  }

  create(payload: CreatePurchaseOrderPayload) {
    return this.http.post<{ data: PurchaseOrder }>(this.url, payload);
  }

  confirm(id: number) {
    return this.http.post<{ data: PurchaseOrder }>(`${this.url}/${id}/confirm`, {});
  }

  receive(id: number, payload: ReceivePayload) {
    return this.http.post<{ data: PurchaseOrder }>(`${this.url}/${id}/receive`, payload);
  }

  cancel(id: number, reason: string) {
    return this.http.post<{ data: PurchaseOrder }>(`${this.url}/${id}/cancel`, { reason });
  }
}