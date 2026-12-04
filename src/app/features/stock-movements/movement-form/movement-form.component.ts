import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { StockMovementService } from '../../../core/services/stock-movement.service';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';
import { MOVEMENT_TYPE_LABELS } from '../../../core/models/stock-movement.model';

@Component({
  selector: 'app-movement-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatCardModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './movement-form.component.html',
})
export class MovementFormComponent implements OnInit {
  private fb        = inject(FormBuilder);
  private movSvc    = inject(StockMovementService);
  private productSvc= inject(ProductService);
  private router    = inject(Router);

  products  = signal<Product[]>([]);
  loading   = signal(false);
  error     = signal('');
  typeLabels = Object.entries(MOVEMENT_TYPE_LABELS);

  form = this.fb.group({
    product_id:    [null as number | null, Validators.required],
    type:          ['', Validators.required],
    quantity:      [1, [Validators.required, Validators.min(1)]],
    notes:         [''],
    movement_date: [new Date(), Validators.required],
  });

  ngOnInit() {
    this.productSvc.getAll({ active_only: true, per_page: 100 })
      .subscribe(r => this.products.set(r.data));
  }

  requiresNotes(): boolean {
    return ['adjustment_in', 'adjustment_out'].includes(this.form.get('type')?.value ?? '');
  }

  submit() {
    if (this.form.invalid) return;
    if (this.requiresNotes() && !this.form.get('notes')?.value) {
      this.error.set('El motivo es obligatorio para los ajustes.');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    const val = this.form.value;
    const payload = {
      ...val,
      movement_date: (val.movement_date as Date).toISOString().split('T')[0],
    };

    this.movSvc.create(payload as any).subscribe({
      next: () => this.router.navigate(['/movements']),
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al registrar movimiento.');
        this.loading.set(false);
      },
    });
  }
}