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
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    RouterLink, MatTableModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatTooltipModule, MatDialogModule,
    MatSnackBarModule, DatePipe,
  ],
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {
  private userSvc  = inject(UserService);
  private dialog   = inject(MatDialog);
  private snackbar = inject(MatSnackBar);
  auth             = inject(AuthService);

  users   = signal<User[]>([]);
  loading = signal(false);

  columns = ['name', 'email', 'role', 'status', 'created_at', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.userSvc.getAll().subscribe({
      next: r => {
        this.users.set(r.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleActive(user: User) {
    const action  = user.is_active ? 'desactivar' : 'activar';
    const actionC = user.is_active ? 'Desactivar' : 'Activar';

    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   `¿${actionC} usuario?`,
        message: `¿Deseas ${action} a "${user.name}"?`,
        confirm: actionC,
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.userSvc.toggleActive(user.id).subscribe({
        next: () => {
          this.snackbar.open(
            `Usuario ${user.is_active ? 'desactivado' : 'activado'} correctamente.`,
            'Cerrar',
            { duration: 3000 }
          );
          this.load();
        },
        error: (err) => {
          this.snackbar.open(
            err.error?.message ?? 'No se pudo cambiar el estado del usuario.',
            'Cerrar',
            { duration: 4000 }
          );
        },
      });
    });
  }

  isSelf(user: User): boolean {
    return user.id === this.auth.currentUser()?.id;
  }
}