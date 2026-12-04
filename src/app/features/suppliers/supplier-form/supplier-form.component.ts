import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupplierService } from '../../../core/services/supplier.service';
import { Supplier } from '../../../core/models/supplier.model';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatCardModule, MatIconModule, MatSnackBarModule,
  ],
  templateUrl: './supplier-form.component.html',
})
export class SupplierFormComponent implements OnInit {
  private fb          = inject(FormBuilder);
  private supplierSvc = inject(SupplierService);
  private router      = inject(Router);
  private route       = inject(ActivatedRoute);
  private snackbar    = inject(MatSnackBar);

  isEdit     = signal(false);
  supplierId = signal<number | null>(null);
  loading    = signal(false);
  error      = signal('');

  form = this.fb.group({
    name:         ['', [Validators.required, Validators.maxLength(255)]],
    tax_id:       ['', [Validators.required, Validators.maxLength(50)]],
    contact_name: [''],
    phone:        [''],
    email:        ['', [Validators.email]],
    address:      [''],
    notes:        [''],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.supplierId.set(+id);
      this.supplierSvc.getOne(+id).subscribe(r => this.form.patchValue(r.data));
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const raw = this.form.getRawValue();
    // Mismo patrón que usamos en los otros forms: null → undefined
    const payload: Partial<Supplier> = {
      name:         raw.name         ?? undefined,
      tax_id:       raw.tax_id       ?? undefined,
      contact_name: raw.contact_name ?? undefined,
      phone:        raw.phone        ?? undefined,
      email:        raw.email        ?? undefined,
      address:      raw.address      ?? undefined,
      notes:        raw.notes        ?? undefined,
    };

    const req = this.isEdit()
      ? this.supplierSvc.update(this.supplierId()!, payload)
      : this.supplierSvc.create(payload);

    req.subscribe({
      next: () => {
        this.snackbar.open(
          this.isEdit() ? 'Proveedor actualizado.' : 'Proveedor creado.',
          'Cerrar',
          { duration: 3000 }
        );
        this.router.navigate(['/suppliers']);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al guardar el proveedor.');
        this.loading.set(false);
      },
    });
  }
}