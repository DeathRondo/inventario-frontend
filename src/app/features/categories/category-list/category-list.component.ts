import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { CategoryService } from '../../../core/services/category.service';
import { AuthService } from '../../../core/services/auth.service';
import { Category } from '../../../core/models/category.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    RouterLink, MatTableModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatTooltipModule, MatDialogModule, MatSnackBarModule,
    DatePipe,
  ],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent implements OnInit {
  private categorySvc = inject(CategoryService);
  private dialog      = inject(MatDialog);
  private snackbar    = inject(MatSnackBar);
  auth                = inject(AuthService);

  categories = signal<Category[]>([]);
  loading    = signal(false);

  columns = ['name', 'description', 'products_count', 'created_at', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.categorySvc.getAll().subscribe({
      next: r => {
        this.categories.set(r.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  delete(category: Category) {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   '¿Eliminar categoría?',
        message: `¿Estás seguro de eliminar "${category.name}"? Esta acción no se puede deshacer.`,
        confirm: 'Eliminar',
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.categorySvc.delete(category.id).subscribe({
        next: () => {
          this.snackbar.open('Categoría eliminada correctamente.', 'Cerrar', { duration: 3000 });
          this.load();
        },
        error: (err) => {
          this.snackbar.open(
            err.error?.message ?? 'No se pudo eliminar la categoría.',
            'Cerrar',
            { duration: 4000 }
          );
        },
      });
    });
  }

  canDelete(category: Category): boolean {
    return (category.products_count ?? 0) === 0;
  }
}