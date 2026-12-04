import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DatePipe, SlicePipe } from '@angular/common';
import {
  StockMovementService,
  MovementFilters,
} from '../../../core/services/stock-movement.service';
import { StockMovement, MOVEMENT_TYPE_LABELS, MovementType } from '../../../core/models/stock-movement.model';

@Component({
  selector: 'app-movement-list',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatDatepickerModule, MatNativeDateModule, MatPaginatorModule,
    MatChipsModule, MatTooltipModule, DatePipe, SlicePipe
  ],
  templateUrl: './movement-list.component.html',
})
export class MovementListComponent implements OnInit {
  private movSvc = inject(StockMovementService);
  private fb     = inject(FormBuilder);

  movements = signal<StockMovement[]>([]);
  total     = signal(0);
  page      = signal(0);
  pageSize  = signal(15);
  loading   = signal(false);

  typeLabels: Record<string, string> = MOVEMENT_TYPE_LABELS;
  typeKeys   = Object.keys(MOVEMENT_TYPE_LABELS) as MovementType[];

  columns = [
    'movement_date', 'product', 'type',
    'quantity', 'stock_change', 'notes', 'user'
  ];

  filters = this.fb.group({
    type:      [''],
    date_from: [null as Date | null],
    date_to:   [null as Date | null],
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    const val = this.filters.value;

    const params: MovementFilters = {
      page:     this.page() + 1,
      per_page: this.pageSize(),
    };

    if (val.type)      params.type      = val.type;
    if (val.date_from) params.date_from = (val.date_from as Date).toISOString().split('T')[0];
    if (val.date_to)   params.date_to   = (val.date_to as Date).toISOString().split('T')[0];

    this.movSvc.getAll(params).subscribe({
      next: r => {
        this.movements.set(r.data);
        this.total.set(r.meta.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  applyFilters() {
    this.page.set(0);
    this.load();
  }

  clearFilters() {
    this.filters.reset();
    this.page.set(0);
    this.load();
  }

  onPage(e: PageEvent) {
    this.page.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
    this.load();
  }

  isIncoming(type: MovementType): boolean {
    return ['in', 'adjustment_in'].includes(type);
  }

  getTypeColor(type: MovementType): string {
    return this.isIncoming(type) ? 'primary' : 'warn';
  }
}