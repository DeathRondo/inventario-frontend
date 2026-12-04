import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatCardModule, MatIconModule, MatSnackBarModule,
  ],
  templateUrl: './category-form.component.html',
})
export class CategoryFormComponent implements OnInit {
  private fb          = inject(FormBuilder);
  private categorySvc = inject(CategoryService);
  private router      = inject(Router);
  private route       = inject(ActivatedRoute);
  private snackbar    = inject(MatSnackBar);

  isEdit     = signal(false);
  categoryId = signal<number | null>(null);
  loading    = signal(false);
  error      = signal('');

  form = this.fb.group({
    name:        ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.categoryId.set(+id);
      this.categorySvc.getOne(+id).subscribe(r => this.form.patchValue(r.data));
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const payload = this.form.getRawValue() as Partial<Category>;
    const req = this.isEdit()
      ? this.categorySvc.update(this.categoryId()!, payload)
      : this.categorySvc.create(payload);

    req.subscribe({
      next: () => {
        this.snackbar.open(
          this.isEdit() ? 'Categoría actualizada.' : 'Categoría creada.',
          'Cerrar',
          { duration: 3000 }
        );
        this.router.navigate(['/categories']);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al guardar la categoría.');
        this.loading.set(false);
      },
    });
  }
}