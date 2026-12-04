import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BarcodeService } from '../../../core/services/barcode.service';
import { ProductService } from '../../../core/services/product.service';
import { ProductBarcode } from '../../../core/models/product-barcode.model';
import { Product } from '../../../core/models/product.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-product-barcodes',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule, MatCardModule,
    MatChipsModule, MatTooltipModule, MatDialogModule, MatSnackBarModule,
  ],
  templateUrl: './product-barcodes.component.html',
})
export class ProductBarcodesComponent implements OnInit {
  private fb         = inject(FormBuilder);
  private barcodeSvc = inject(BarcodeService);
  private productSvc = inject(ProductService);
  private route      = inject(ActivatedRoute);
  private dialog     = inject(MatDialog);
  private snackbar   = inject(MatSnackBar);

  productId = signal<number>(0);
  product   = signal<Product | null>(null);
  barcodes  = signal<ProductBarcode[]>([]);
  loading   = signal(false);
  saving    = signal(false);
  error     = signal('');

  columns = ['barcode', 'unit_factor', 'description', 'type', 'actions'];

  form = this.fb.group({
    barcode:     ['', [Validators.required, Validators.maxLength(255)]],
    unit_factor: [1, [Validators.required, Validators.min(1)]],
    description: [''],
  });

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.productId.set(id);

    this.productSvc.getOne(id).subscribe(r => this.product.set(r.data));
    this.loadBarcodes();
  }

  loadBarcodes() {
    this.loading.set(true);
    this.barcodeSvc.getForProduct(this.productId()).subscribe({
      next: r => {
        this.barcodes.set(r.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addBarcode() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');

    const raw = this.form.getRawValue();
    const payload = {
      barcode:     raw.barcode     ?? undefined,
      unit_factor: raw.unit_factor ?? undefined,
      description: raw.description ?? undefined,
    };

    this.barcodeSvc.create(this.productId(), payload).subscribe({
      next: () => {
        this.snackbar.open('Código agregado.', 'Cerrar', { duration: 3000 });
        this.form.reset({ unit_factor: 1 });
        this.saving.set(false);
        this.loadBarcodes();
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'No se pudo agregar el código.');
        this.saving.set(false);
      },
    });
  }

  deleteBarcode(barcode: ProductBarcode) {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   '¿Eliminar código?',
        message: `¿Eliminar el código "${barcode.barcode}" (${barcode.description || 'sin descripción'})?`,
        confirm: 'Eliminar',
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.barcodeSvc.delete(barcode.id).subscribe({
        next: () => {
          this.snackbar.open('Código eliminado.', 'Cerrar', { duration: 3000 });
          this.loadBarcodes();
        },
        error: (err) => {
          this.snackbar.open(
            err.error?.message ?? 'No se pudo eliminar el código.',
            'Cerrar', { duration: 4000 }
          );
        },
      });
    });
  }
}