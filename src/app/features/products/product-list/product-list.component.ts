import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatFormFieldModule, MatSelectModule,
    MatChipsModule, MatPaginatorModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  private productSvc  = inject(ProductService);
  private categorySvc = inject(CategoryService);
  private dialog      = inject(MatDialog);
  auth                = inject(AuthService);
  private route       = inject(ActivatedRoute);

  products   = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  total      = signal(0);
  page       = signal(0);
  pageSize   = signal(15);

  searchCtrl     = new FormControl('');
  categoryCtrl   = new FormControl('');
  lowStockOnly   = signal(false);

  columns = ['sku', 'name', 'category', 'stock', 'min_stock', 'status', 'actions'];

  ngOnInit() {
    this.categorySvc.getAll().subscribe(r => this.categories.set(r.data));

    this.route.queryParams.subscribe(params => {
      if (params['low_stock']) this.lowStockOnly.set(true);
      this.load();
    });

    this.searchCtrl.valueChanges.pipe(
      debounceTime(300), distinctUntilChanged()
    ).subscribe(() => { this.page.set(0); this.load(); });

    this.categoryCtrl.valueChanges.subscribe(() => { this.page.set(0); this.load(); });
  }

  load() {
    this.productSvc.getAll({
      search:      this.searchCtrl.value ?? '',
      category_id: this.categoryCtrl.value ? +this.categoryCtrl.value : undefined,
      low_stock:   this.lowStockOnly() || undefined,
      page:        this.page() + 1,
      per_page:    this.pageSize(),
    }).subscribe(r => {
      this.products.set(r.data);
      this.total.set(r.meta.total);
    });
  }

  onPage(e: PageEvent) {
    this.page.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
    this.load();
  }

  toggleActive(product: Product) {
    const action = product.is_active ? 'desactivar' : 'activar';
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   `¿${action.charAt(0).toUpperCase() + action.slice(1)} producto?`,
        message: `¿Deseas ${action} el producto "${product.name}"?`,
        confirm: action.charAt(0).toUpperCase() + action.slice(1),
      }
    }).afterClosed().subscribe(confirmed => {
      if (confirmed) this.productSvc.toggleActive(product.id).subscribe(() => this.load());
    });
  }
}