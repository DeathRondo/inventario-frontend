import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { StockMovement } from '../models/stock-movement.model';

export interface DashboardStats {
  total_products:        number;
  low_stock_count:       number;
  zero_stock_count:      number;
  total_inventory_value: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  getMovementsTrend() {
    return this.http.get<{ labels: string[]; incoming: number[]; outgoing: number[] }>(
      `${environment.apiUrl}/dashboard/movements-trend`
    );
  }
  getTopProducts() {
    return this.http.get<{ name: string; sku: string; total_moved: number }[]>(
      `${environment.apiUrl}/dashboard/top-products`
    );
  }
  get() {
    return this.http.get<{
      stats:            DashboardStats;
      recent_movements: StockMovement[];
    }>(`${environment.apiUrl}/dashboard`);
  }
  getValuation() {
    return this.http.get<{ total_value: number; with_cost: number; without_cost: number }>(
      `${environment.apiUrl}/dashboard/valuation`
    );
  }

  getPendingOrders() {
    return this.http.get<{
      count: number;
      recent: { id: number; supplier_name: string; status: string }[];
    }>(`${environment.apiUrl}/dashboard/pending-orders`);
  }
}