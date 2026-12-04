import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CurrencyPipe } from '@angular/common';
import { DashboardService } from '../../../../core/services/dashboard.service';

@Component({
  selector: 'app-metrics-cards',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatIconModule, MatButtonModule, CurrencyPipe],
  template: `
    <div class="metrics-row">
      <!-- Valorización -->
      <mat-card class="metric-card">
        <div class="metric-icon valuation">
          <mat-icon>savings</mat-icon>
        </div>
        <div class="metric-body">
          <div class="metric-label">Valor del inventario</div>
          <div class="metric-value">
            {{ valuation()?.total_value | currency:'USD':'symbol':'1.0-0' }}
          </div>
          @if (valuation()?.without_cost) {
            <div class="metric-hint">
              {{ valuation()!.without_cost }} producto(s) sin costo registrado
            </div>
          }
        </div>
      </mat-card>

      <!-- Órdenes pendientes -->
      <mat-card class="metric-card">
        <div class="metric-icon orders">
          <mat-icon>pending_actions</mat-icon>
        </div>
        <div class="metric-body">
          <div class="metric-label">Órdenes pendientes</div>
          <div class="metric-value">{{ pending()?.count ?? 0 }}</div>
          @if (pending()?.count) {
            <a mat-button color="primary" routerLink="/purchase-orders"
               [queryParams]="{ status: 'confirmed' }">
              Ver órdenes
            </a>
          } @else {
            <div class="metric-hint">Sin órdenes por recibir</div>
          }
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .metrics-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }
    .metric-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
    }
    .metric-icon {
      width: 56px; height: 56px;
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      mat-icon { font-size: 28px; width: 28px; height: 28px; color: #fff; }
    }
    .metric-icon.valuation { background: #2e7d32; }
    .metric-icon.orders    { background: #e67e22; }
    .metric-label { font-size: 0.85rem; color: #888; }
    .metric-value { font-size: 1.8rem; font-weight: bold; color: #1e3a5f; }
    .metric-hint  { font-size: 0.75rem; color: #aaa; }
  `],
})
export class MetricsCardsComponent implements OnInit {
  private svc = inject(DashboardService);

  valuation = signal<{ total_value: number; with_cost: number; without_cost: number } | null>(null);
  pending   = signal<{ count: number; recent: any[] } | null>(null);

  ngOnInit() {
    this.svc.getValuation().subscribe(d => this.valuation.set(d));
    this.svc.getPendingOrders().subscribe(d => this.pending.set(d));
  }
}