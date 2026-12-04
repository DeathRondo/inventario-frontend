import { Component, inject, OnInit, signal, ViewChild, ElementRef, afterNextRender, Injector } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../../../core/services/dashboard.service';

Chart.register(...registerables);   // registra todo lo necesario de Chart.js

@Component({
  selector: 'app-movements-trend-chart',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <mat-card class="chart-card">
      <mat-card-header>
        <mat-card-title>Movimientos — últimos 30 días</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="chart-wrapper">
          <canvas #canvas></canvas>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .chart-wrapper { position: relative; height: 280px; }
  `],
})
export class MovementsTrendChartComponent implements OnInit {
  private svc      = inject(DashboardService);
  private injector = inject(Injector);

  @ViewChild('canvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngOnInit() {
    this.svc.getMovementsTrend().subscribe(data => {
      // Espera a que el canvas exista en el DOM antes de dibujar
      afterNextRender(() => this.renderChart(data), { injector: this.injector });
    });
  }

  private renderChart(data: { labels: string[]; incoming: number[]; outgoing: number[] }) {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    // Si ya había un gráfico, destrúyelo antes de recrear (evita errores de canvas)
    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Entradas',
            data: data.incoming,
            borderColor: '#2e7d32',
            backgroundColor: 'rgba(46,125,50,0.1)',
            tension: 0.3,
            fill: true,
          },
          {
            label: 'Salidas',
            data: data.outgoing,
            borderColor: '#c62828',
            backgroundColor: 'rgba(198,40,40,0.1)',
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { beginAtZero: true } },
      },
    });
  }
}