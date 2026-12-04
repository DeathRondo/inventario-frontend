import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-settings-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatButtonModule, MatCardModule, MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './settings-form.component.html',
})
export class SettingsFormComponent implements OnInit {
  private fb       = inject(FormBuilder);
  private svc      = inject(SettingsService);
  private snackbar = inject(MatSnackBar);

  loading = signal(false);
  saving  = signal(false);
  error   = signal('');

  // Monedas frecuentes (puedes ampliar la lista)
  currencies = [
    { code: 'CLP', label: 'Peso chileno (CLP)' },
    { code: 'USD', label: 'Dólar (USD)' },
    { code: 'EUR', label: 'Euro (EUR)' },
    { code: 'ARS', label: 'Peso argentino (ARS)' },
    { code: 'PEN', label: 'Sol peruano (PEN)' },
    { code: 'MXN', label: 'Peso mexicano (MXN)' },
  ];

  form = this.fb.group({
    business_name:         ['', [Validators.required, Validators.maxLength(255)]],
    currency:              ['CLP', Validators.required],
    notifications_enabled: [true],
    digest_frequency:      ['daily', Validators.required],
    alert_emails:          [''],
  });

  ngOnInit() {
    this.loading.set(true);
    this.svc.get().subscribe({
      next: (settings) => {
        this.form.patchValue(settings);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la configuración.');
        this.loading.set(false);
      },
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');

    const raw = this.form.getRawValue();
    const payload = {
      business_name:         raw.business_name         ?? undefined,
      currency:              raw.currency              ?? undefined,
      notifications_enabled: raw.notifications_enabled ?? undefined,
      digest_frequency:      raw.digest_frequency      ?? undefined,
      alert_emails:          raw.alert_emails          ?? '',
    };

    this.svc.update(payload as any).subscribe({
      next: () => {
        this.snackbar.open('Configuración guardada correctamente.', 'Cerrar', { duration: 3000 });
        this.saving.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Error al guardar la configuración.');
        this.saving.set(false);
      },
    });
  }
}