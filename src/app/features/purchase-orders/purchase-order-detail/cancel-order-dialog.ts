import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-cancel-order-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>Cancelar orden</h2>
    <mat-dialog-content>
      <p>Indica el motivo de la cancelación. Esta acción no se puede deshacer.</p>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Motivo</mat-label>
        <textarea matInput [formControl]="reason" rows="3"
                  placeholder="Ej: El proveedor no tiene stock disponible"></textarea>
        @if (reason.hasError('required') && reason.touched) {
          <mat-error>El motivo es obligatorio</mat-error>
        }
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Volver</button>
      <button mat-raised-button color="warn" (click)="submit()">
        Cancelar orden
      </button>
    </mat-dialog-actions>
  `,
})
export class CancelOrderDialogComponent {
  private fb        = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CancelOrderDialogComponent>);

  reason = this.fb.control('', [Validators.required, Validators.maxLength(500)]);

  submit() {
    if (this.reason.invalid) {
      this.reason.markAsTouched();
      return;
    }
    this.dialogRef.close(this.reason.value);
  }
}