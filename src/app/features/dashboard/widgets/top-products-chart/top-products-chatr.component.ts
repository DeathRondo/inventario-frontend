import { Component, inject, OnInit, ViewChild, ElementRef, afterNextRender, Injector } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../../../core/services/dashboard.service';

Chart.register(...registerables);

@Component({
  selector: 'app-top-products-chart',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>Top 5 productos con más movimiento</mat-card-title>
        <mat-card-subtitle>Últimos 30 días</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <div class="chart-wrapper">
          <canvas #canvas></canvas>
        </div>
        @if (empty) {
          <p class="empty-hint">Aún no hay movimientos registrados en este período.</p>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-wrapper { position: relative; height: 280px; }
    .empty-hint { text-align: center; color: #999; padding: 20px 0; }
  `],
})
export class TopProductsChartComponent implements OnInit {
  private svc      = inject(DashboardService);
  private injector = inject(Injector);

  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  empty = false;

  ngOnInit() {
    this.svc.getTopProducts().subscribe(data => {
      if (!data || data.length === 0) {
        this.empty = true;
        return;
      }
      afterNextRender(() => this.renderChart(data), { injector: this.injector });
    });
  }

  private renderChart(data: { name: string; sku: string; total_moved: number }[]) {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.map(d => d.name),
        datasets: [{
          label: 'Unidades movidas',
          data: data.map(d => d.total_moved),
          backgroundColor: '#2d7dd2',
          borderRadius: 4,
        }],
      },
      options: {
        indexAxis: 'y',            // barras horizontales, más legibles para nombres
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true } },
      },
    });
  }
}