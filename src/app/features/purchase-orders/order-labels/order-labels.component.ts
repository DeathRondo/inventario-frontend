import { Component, inject, OnInit, signal, AfterViewInit, afterNextRender, Injector } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import JsBarcode from 'jsbarcode';
import { PurchaseOrderService } from '../../../core/services/purchase-order.service';
import { PurchaseOrder } from '../../../core/models/purchase-order.model';

interface LabelData {
  sku: string;
  name: string;
  copies: number;
}

@Component({
  selector: 'app-order-labels',
  standalone: true,
  imports: [
    RouterLink, FormsModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule,
  ],
  templateUrl: './order-labels.component.html',
})
export class OrderLabelsComponent implements OnInit, AfterViewInit {
  private poSvc = inject(PurchaseOrderService);
  private route = inject(ActivatedRoute);

  order   = signal<PurchaseOrder | null>(null);
  labels  = signal<LabelData[]>([]);
  loading = signal(false);

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.loading.set(true);

    this.poSvc.getOne(id).subscribe({
      next: r => {
        this.order.set(r.data);

        // Una etiqueta por producto de la orden, 1 copia por defecto
        const labels = (r.data.items ?? [])
          .filter(it => it.product?.sku)
          .map(it => ({
            sku:    it.product!.sku,
            name:   it.product!.name,
            copies: 1,
          }));

        this.labels.set(labels);
        this.loading.set(false);
        this.renderBarcodes(); 
      },
      error: () => this.loading.set(false),
    });
  }

  ngAfterViewInit() {
    // por si acaso, re-render tras la vista
    setTimeout(() => this.renderBarcodes(), 100);
  }

  private injector = inject(Injector);

  // Recorre todos los SVG del DOM y dibuja el código de barras en cada uno
  private renderBarcodes() {
  afterNextRender(() => {
    this.labels().forEach((label, i) => {
      for (let c = 0; c < label.copies; c++) {
        const elemId = `barcode-${i}-${c}`;
        const elem = document.getElementById(elemId);
        if (elem) {
          try {
            JsBarcode(`#${elemId}`, label.sku, {
              format:       'CODE128',
              width:        1.6,
              height:       50,
              fontSize:     12,
              margin:       4,
              displayValue: true,
            });
          } catch (e) {
            console.error('Error generando código para', label.sku, e);
          }
        }
      }
    });
  }, { injector: this.injector });
}

  // Cambiar el número de copias y re-renderizar
  updateCopies(index: number, value: number) {
    const labels = [...this.labels()];
    labels[index].copies = Math.max(1, value);
    this.labels.set(labels);
    setTimeout(() => this.renderBarcodes(), 0);
  }

  // Genera un arreglo [0, 1, ..., n-1] para el @for de copias
  copiesArray(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  print() {
    window.print();
  }
}