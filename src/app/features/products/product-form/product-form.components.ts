import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatCardModule, MatIconModule,
  ],
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnInit {
  private fb         = inject(FormBuilder);
  private productSvc = inject(ProductService);
  private categorySvc= inject(CategoryService);
  private router     = inject(Router);
  private route      = inject(ActivatedRoute);

  categories = signal<Category[]>([]);
  isEdit     = signal(false);
  productId  = signal<number | null>(null);
  loading    = signal(false);
  error      = signal('');

  form = this.fb.group({
    name:          ['', [Validators.required, Validators.maxLength(255)]],
    sku:           ['', [Validators.required]],
    category_id:   [null as number | null, Validators.required],
    description:   [''],
    unit:          ['unidad', Validators.required],
    cost_price:    [null as number | null],
    current_stock: [0, [Validators.required, Validators.min(0)]],
    min_stock:     [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit() {
    this.categorySvc.getAll().subscribe(r => this.categories.set(r.data));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.productId.set(+id);
      this.form.get('sku')!.disable();
      this.productSvc.getOne(+id).subscribe(r => this.form.patchValue(r.data as any));
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const payload = this.form.getRawValue();
    const req = this.isEdit()
      ? this.productSvc.update(this.productId()!, payload as any)
      : this.productSvc.create(payload as any);

    req.subscribe({
      next: () => this.router.navigate(['/products']),
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al guardar.');
        this.loading.set(false);
      },
    });
  }
}