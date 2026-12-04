import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { DashboardService, DashboardStats } from '../../core/services/dashboard.service';
import { StockMovement, MOVEMENT_TYPE_LABELS } from '../../core/models/stock-movement.model';
import { MovementsTrendChartComponent } from './widgets/movement-trend-chart/movement-trend-chart.component';
import { TopProductsChartComponent } from './widgets/top-products-chart/top-products-chatr.component';
import { MetricsCardsComponent } from './widgets/metrics-cards/metrics-card.component';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink, MatCardModule, MatIconModule, MatButtonModule,
    MatTableModule, MatChipsModule, DatePipe, CurrencyPipe, MovementsTrendChartComponent, TopProductsChartComponent,
    MetricsCardsComponent,
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);

  stats    = signal<DashboardStats | null>(null);
  movements = signal<StockMovement[]>([]);
  labels: Record<string, string> = MOVEMENT_TYPE_LABELS;
  columns  = ['product', 'type', 'quantity', 'date', 'user'];

  ngOnInit() {
    this.svc.get().subscribe(res => {
      this.stats.set(res.stats);
      this.movements.set(res.recent_movements);
    });
  }
}