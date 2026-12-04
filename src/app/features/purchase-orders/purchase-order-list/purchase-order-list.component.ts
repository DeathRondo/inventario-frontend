import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { PurchaseOrderService } from '../../../core/services/purchase-order.service';
import { SupplierService } from '../../../core/services/supplier.service';
import {
  PurchaseOrder,
  PurchaseOrderStatus,
  PO_STATUS_LABELS,
  PO_STATUS_COLORS,
} from '../../../core/models/purchase-order.model';
import { Supplier } from '../../../core/models/supplier.model';

@Component({
  selector: 'app-purchase-order-list',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatSelectModule, MatChipsModule,
    MatPaginatorModule, DatePipe, CurrencyPipe,
  ],
  templateUrl: './purchase-order-list.component.html',
})
export class PurchaseOrderListComponent implements OnInit {
  private poSvc       = inject(PurchaseOrderService);
  private supplierSvc = inject(SupplierService);
  private fb          = inject(FormBuilder);

  orders    = signal<PurchaseOrder[]>([]);
  suppliers = signal<Supplier[]>([]);
  total     = signal(0);
  page      = signal(0);
  pageSize  = signal(15);
  loading   = signal(false);

  statusLabels: Record<string, string> = PO_STATUS_LABELS;
  statusColors: Record<string, string> = PO_STATUS_COLORS;
  statusKeys   = Object.keys(PO_STATUS_LABELS) as PurchaseOrderStatus[];

  columns = ['id', 'supplier', 'status', 'items', 'total', 'expected_date', 'actions'];

  filters = this.fb.group({
    supplier_id: [''],
    status:      [''],
  });

  ngOnInit() {
    this.supplierSvc.getAll().subscribe(r => this.suppliers.set(r.data));
    this.load();

    this.filters.valueChanges.subscribe(() => {
      this.page.set(0);
      this.load();
    });
  }

  load() {
    this.loading.set(true);
    const val = this.filters.value;

    this.poSvc.getAll({
      supplier_id: val.supplier_id ? +val.supplier_id : undefined,
      status:      val.status || undefined,
      page:        this.page() + 1,
      per_page:    this.pageSize(),
    }).subscribe({
      next: r => {
        this.orders.set(r.data);
        this.total.set(r.meta.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(e: PageEvent) {
    this.page.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
    this.load();
  }
}