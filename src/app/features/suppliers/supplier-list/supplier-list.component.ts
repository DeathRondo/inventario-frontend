import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { SupplierService } from '../../../core/services/supplier.service';
import { AuthService } from '../../../core/services/auth.service';
import { Supplier } from '../../../core/models/supplier.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatFormFieldModule, MatChipsModule,
    MatTooltipModule, MatDialogModule, MatSnackBarModule,
  ],
  templateUrl: './supplier-list.component.html',
})
export class SupplierListComponent implements OnInit {
  private supplierSvc = inject(SupplierService);
  private dialog      = inject(MatDialog);
  private snackbar    = inject(MatSnackBar);
  auth                = inject(AuthService);

  suppliers = signal<Supplier[]>([]);
  loading   = signal(false);

  searchCtrl = new FormControl('');

  columns = ['name', 'tax_id', 'contact', 'phone', 'status', 'actions'];

  ngOnInit() {
    this.load();

    this.searchCtrl.valueChanges.pipe(
      debounceTime(300), distinctUntilChanged()
    ).subscribe(() => this.load());
  }

  load() {
    this.loading.set(true);
    this.supplierSvc.getAll({
      search: this.searchCtrl.value ?? '',
    }).subscribe({
      next: r => {
        this.suppliers.set(r.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleActive(supplier: Supplier) {
    const action  = supplier.is_active ? 'desactivar' : 'activar';
    const actionC = action.charAt(0).toUpperCase() + action.slice(1);

    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   `¿${actionC} proveedor?`,
        message: `¿Deseas ${action} a "${supplier.name}"?`,
        confirm: actionC,
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.supplierSvc.toggleActive(supplier.id).subscribe({
        next: () => {
          this.snackbar.open(
            `Proveedor ${supplier.is_active ? 'desactivado' : 'activado'} correctamente.`,
            'Cerrar',
            { duration: 3000 }
          );
          this.load();
        },
        error: (err) => {
          this.snackbar.open(
            err.error?.message ?? 'No se pudo cambiar el estado del proveedor.',
            'Cerrar',
            { duration: 4000 }
          );
        },
      });
    });
  }
}