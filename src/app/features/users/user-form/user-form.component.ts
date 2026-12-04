import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatCardModule, MatIconModule,
    MatDividerModule, MatSnackBarModule,
  ],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent implements OnInit {
  private fb       = inject(FormBuilder);
  private userSvc  = inject(UserService);
  private router   = inject(Router);
  private route    = inject(ActivatedRoute);
  private snackbar = inject(MatSnackBar);

  isEdit   = signal(false);
  userId   = signal<number | null>(null);
  loading  = signal(false);
  error    = signal('');
  hidePassword = signal(true);

  form = this.fb.group({
    name:     ['', [Validators.required, Validators.maxLength(255)]],
    email:    ['', [Validators.required, Validators.email]],
    role:     ['operator', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.userId.set(+id);

      // Al editar, la contraseña no es requerida
      this.form.get('password')!.clearValidators();
      this.form.get('password')!.updateValueAndValidity();

      this.userSvc.getOne(+id).subscribe(r => {
        this.form.patchValue({
          name:  r.data.name,
          email: r.data.email,
          role:  r.data.role,
        });
      });
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    // Al editar, solo enviar contraseña si se escribió algo
    const raw     = this.form.value;
    const payload: any = {
      name:  raw.name,
      email: raw.email,
      role:  raw.role,
    };

    if (!this.isEdit() || (this.isEdit() && raw.password)) {
      payload.password = raw.password;
    }

    const req = this.isEdit()
      ? this.userSvc.update(this.userId()!, payload)
      : this.userSvc.create(payload);

    req.subscribe({
      next: () => {
        this.snackbar.open(
          this.isEdit() ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.',
          'Cerrar',
          { duration: 3000 }
        );
        this.router.navigate(['/users']);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al guardar el usuario.');
        this.loading.set(false);
      },
    });
  }
}