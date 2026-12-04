import { Component, inject, OnInit, signal, computed } from '@angular/core';
import {
  FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs/operators';
import { PurchaseOrderService } from '../../../core/services/purchase-order.service';
import { SupplierService } from '../../../core/services/supplier.service';
import { ProductService } from '../../../core/services/product.service';
import { Supplier } from '../../../core/models/supplier.model';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-purchase-order-form',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatCardModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule, MatTableModule,
    MatSnackBarModule, CurrencyPipe,
  ],
  templateUrl: './purchase-order-form.component.html',
})
export class PurchaseOrderFormComponent implements OnInit {
  private fb         = inject(FormBuilder);
  private poSvc      = inject(PurchaseOrderService);
  private supplierSvc= inject(SupplierService);
  private productSvc = inject(ProductService);
  private router     = inject(Router);
  private snackbar   = inject(MatSnackBar);

  suppliers = signal<Supplier[]>([]);
  products  = signal<Product[]>([]);
  loading   = signal(false);
  error     = signal('');

  columns = ['product', 'quantity', 'price', 'subtotal', 'actions'];

  form = this.fb.group({
    supplier_id:   [null as number | null, Validators.required],
    expected_date: [null as Date | null],
    notes:         [''],
    items:         this.fb.array([]),
  });

  // El FormArray de líneas. Un getter para acceder cómodo desde el template.
  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  // Señal que refleja los valores del formulario en tiempo real.
  // Con esto el total se recalcula solo cada vez que algo cambia.
  private formValue = toSignal(
    this.form.valueChanges.pipe(startWith(this.form.value))
  );

  // Total calculado en vivo a partir de las líneas.
  total = computed(() => {
    this.formValue(); // dependencia: recalcula cuando el form cambia
    return this.items.controls.reduce((sum, ctrl) => {
      const qty   = ctrl.get('expected_qty')?.value || 0;
      const price = ctrl.get('unit_price')?.value || 0;
      return sum + qty * price;
    }, 0);
  });

  ngOnInit() {
    this.supplierSvc.getAll().subscribe(r => this.suppliers.set(r.data));
    this.productSvc.getAll({ active_only: true, per_page: 200 })
      .subscribe(r => this.products.set(r.data));

    // Arrancamos con una línea vacía para que el usuario no vea la tabla vacía
    this.addItem();
  }

  // Crea un nuevo grupo de línea
  private newItemGroup(): FormGroup {
    return this.fb.group({
      product_id:   [null as number | null, Validators.required],
      expected_qty: [1, [Validators.required, Validators.min(1)]],
      unit_price:   [0, [Validators.required, Validators.min(0)]],
    });
  }

  addItem() {
    this.items.push(this.newItemGroup());
  }

  removeItem(index: number) {
    this.items.removeAt(index);
    // Si borraron todas, dejamos siempre al menos una línea
    if (this.items.length === 0) this.addItem();
  }

  // Cuando eligen un producto, autocompletamos su precio de costo si lo tiene
  onProductSelected(index: number, productId: number) {
    const product = this.products().find(p => p.id === productId);
    if (product?.cost_price != null) {
      this.items.at(index).get('unit_price')?.setValue(product.cost_price);
    }
  }

  // Evita elegir el mismo producto en dos líneas: devuelve los ya usados
  usedProductIds(currentIndex: number): number[] {
    return this.items.controls
      .map((c, i) => i !== currentIndex ? c.get('product_id')?.value : null)
      .filter((v): v is number => v != null);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos: proveedor y al menos una línea válida.');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    const raw = this.form.getRawValue();
    const payload = {
      supplier_id:   raw.supplier_id!,
      expected_date: raw.expected_date
        ? (raw.expected_date as Date).toISOString().split('T')[0]
        : undefined,
      notes: raw.notes || undefined,
      items: (raw.items as any[]).map(it => ({
        product_id:   it.product_id,
        expected_qty: it.expected_qty,
        unit_price:   it.unit_price,
      })),
    };

    this.poSvc.create(payload).subscribe({
      next: (res) => {
        this.snackbar.open('Orden creada correctamente.', 'Cerrar', { duration: 3000 });
        // Vamos directo al detalle de la orden recién creada
        this.router.navigate(['/purchase-orders', res.data.id]);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al crear la orden.');
        this.loading.set(false);
      },
    });
  }
}