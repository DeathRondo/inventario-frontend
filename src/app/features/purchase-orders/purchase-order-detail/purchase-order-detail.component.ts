import { Component, inject, OnInit, signal, computed, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormArray, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { PurchaseOrderService } from '../../../core/services/purchase-order.service';
import {
  PurchaseOrder, PurchaseOrderStatus,
  PO_STATUS_LABELS, PO_STATUS_COLORS,
} from '../../../core/models/purchase-order.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CancelOrderDialogComponent } from './cancel-order-dialog';
import { BarcodeService } from '../../../core/services/barcode.service';
import { ResolvedBarcode } from '../../../core/models/product-barcode.model';

@Component({
  selector: 'app-purchase-order-detail',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatChipsModule, MatTableModule, MatFormFieldModule,
    MatInputModule, MatDatepickerModule, MatNativeDateModule,
    MatDialogModule, MatSnackBarModule, DatePipe, CurrencyPipe,
  ],
  templateUrl: './purchase-order-detail.component.html',
})
export class PurchaseOrderDetailComponent implements OnInit {

  private fb       = inject(FormBuilder);
  private poSvc    = inject(PurchaseOrderService);
  private route    = inject(ActivatedRoute);
  private router   = inject(Router);
  private dialog   = inject(MatDialog);
  private snackbar = inject(MatSnackBar);
  private barcodeSvc = inject(BarcodeService);


  @ViewChild('scanInput')    scanInputRef?:    ElementRef<HTMLInputElement>;
  @ViewChild('scanQtyInput') scanQtyInputRef?: ElementRef<HTMLInputElement>;

  scanCode          = signal('');
  activeScan        = signal<ResolvedBarcode | null>(null);
  scanQty           = signal(1);
  scanError         = signal('');
  highlightedItemId = signal<number | null>(null);
  order             = signal<PurchaseOrder | null>(null);
  loading           = signal(false);
  saving            = signal(false);

  statusLabels = PO_STATUS_LABELS;
  statusColors = PO_STATUS_COLORS;

  itemColumns    = ['product', 'expected', 'received', 'pending', 'price', 'subtotal'];
  receiveColumns = ['product', 'pending', 'receive_qty'];

  // Formulario de recepción (se llena cuando la orden es recibible)
  receiveForm = this.fb.group({
    movement_date: [new Date(), Validators.required],
    items:         this.fb.array([]),
  });

  get receiveItems(): FormArray {
    return this.receiveForm.get('items') as FormArray;
  }

  // ── Flags de estado: qué se puede hacer según el estado actual ──
  canConfirm = computed(() => this.order()?.status === 'draft');
  canCancel  = computed(() =>
    ['draft', 'confirmed'].includes(this.order()?.status ?? ''));
  canReceive = computed(() =>
    ['confirmed', 'partial'].includes(this.order()?.status ?? ''));
  isClosed   = computed(() =>
    ['complete', 'cancelled'].includes(this.order()?.status ?? ''));

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.loadOrder(id);
  }

  loadOrder(id: number) {
    this.loading.set(true);
    this.poSvc.getOne(id).subscribe({
      next: r => {
        this.order.set(r.data);
        this.buildReceiveForm();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackbar.open('No se pudo cargar la orden.', 'Cerrar', { duration: 4000 });
      },
    });
  }

  // Construye el formulario de recepción con una línea por cada ítem pendiente
  private buildReceiveForm() {
    const order = this.order();
    if (!order || !this.canReceive()) return;

    this.receiveItems.clear();
    order.items?.forEach(item => {
      const pending = item.pending_qty;
      if (pending > 0) {
        this.receiveItems.push(this.fb.group({
          item_id:      [item.id],
          product_id:   [item.product?.id], 
          product_name: [item.product?.name],
          pending:      [pending],
          received_qty: [0, [Validators.min(0), Validators.max(pending)]],
        }));
      }
    });
  }

  // Botón "recibir todo lo pendiente": rellena cada campo con su pendiente
  fillAllPending() {
    this.receiveItems.controls.forEach(ctrl => {
      ctrl.get('received_qty')?.setValue(ctrl.get('pending')?.value);
    });
  }

  confirm() {
    const order = this.order();
    if (!order) return;

    this.dialog.open(ConfirmDialogComponent, {
      data: {
        title:   '¿Confirmar orden?',
        message: 'Una vez confirmada no podrás editar su contenido. ¿Continuar?',
        confirm: 'Confirmar',
      }
    }).afterClosed().subscribe(ok => {
      if (!ok) return;
      this.saving.set(true);
      this.poSvc.confirm(order.id).subscribe({
        next: r => {
          this.order.set(r.data);
          this.buildReceiveForm();
          this.saving.set(false);
          this.snackbar.open('Orden confirmada.', 'Cerrar', { duration: 3000 });
        },
        error: (err) => {
          this.saving.set(false);
          this.snackbar.open(err.error?.message ?? 'Error al confirmar.', 'Cerrar', { duration: 4000 });
        },
      });
    });
  }

  cancel() {
    const order = this.order();
    if (!order) return;

    this.dialog.open(CancelOrderDialogComponent).afterClosed().subscribe((reason?: string) => {
      if (!reason) return;
      this.saving.set(true);
      this.poSvc.cancel(order.id, reason).subscribe({
        next: r => {
          this.order.set(r.data);
          this.saving.set(false);
          this.snackbar.open('Orden cancelada.', 'Cerrar', { duration: 3000 });
        },
        error: (err) => {
          this.saving.set(false);
          this.snackbar.open(err.error?.message ?? 'Error al cancelar.', 'Cerrar', { duration: 4000 });
        },
      });
    });
  }

  receive() {
    const order = this.order();
    if (!order || this.receiveForm.invalid) {
      this.snackbar.open('Revisa las cantidades ingresadas.', 'Cerrar', { duration: 3000 });
      return;
    }

    const raw = this.receiveForm.getRawValue();
    const itemsToReceive = (raw.items as any[])
      .filter(it => it.received_qty > 0)
      .map(it => ({ item_id: it.item_id, received_qty: it.received_qty }));

    if (itemsToReceive.length === 0) {
      this.snackbar.open('Ingresa al menos una cantidad a recibir.', 'Cerrar', { duration: 3000 });
      return;
    }

    this.saving.set(true);
    this.poSvc.receive(order.id, {
      movement_date: (raw.movement_date as Date).toISOString().split('T')[0],
      items: itemsToReceive,
    }).subscribe({
      next: r => {
        this.order.set(r.data);
        this.buildReceiveForm();
        this.saving.set(false);
        this.snackbar.open('Recepción registrada correctamente.', 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        this.saving.set(false);
        this.snackbar.open(err.error?.message ?? 'Error al registrar la recepción.', 'Cerrar', { duration: 4000 });
      },
    });
  }

  // Se dispara cuando el lector "teclea" el código y presiona Enter
  onScan() {
    const code = this.scanCode().trim();
    if (!code) return;
    this.scanError.set('');

    this.barcodeSvc.resolve(code).subscribe({
      next: (res) => {
        // ¿Este producto está en la orden y con algo pendiente?
        const line = this.receiveItems.controls.find(
          c => c.get('product_id')?.value === res.product.id
        );

        if (!line) {
          this.scanError.set(
            `"${res.product.name}" no tiene cantidades pendientes en esta orden.`
          );
          this.activeScan.set(null);
          this.resetScanInput();
          return;
        }

        // Guardamos el escaneo activo y enfocamos el campo de cantidad
        this.activeScan.set(res);
        this.scanQty.set(1);
        this.scanCode.set('');
        setTimeout(() => this.scanQtyInputRef?.nativeElement.focus(), 0);
      },
      error: (err) => {
        this.scanError.set(err.error?.message ?? 'Código no encontrado.');
        this.activeScan.set(null);
        this.resetScanInput();
      },
    });
  }

  // Confirma la cantidad de paquetes escaneados y la suma a la línea
  addScanned() {
    const scan = this.activeScan();
    if (!scan) return;

    const packages = this.scanQty();
    if (!packages || packages < 1) return;

    const line = this.receiveItems.controls.find(
      c => c.get('product_id')?.value === scan.product.id
    );
    if (!line) return;

    const pending = line.get('pending')?.value ?? 0;
    const current = line.get('received_qty')?.value ?? 0;
    const toAdd   = packages * scan.unit_factor;   // ← aquí se aplica el factor
    let next      = current + toAdd;

    if (next > pending) {
      next = pending;
      this.snackbar.open(
        `Ajustado al máximo pendiente (${pending} uds).`, 'Cerrar', { duration: 3000 }
      );
    }

    line.get('received_qty')?.setValue(next);

    // Resalta la línea brevemente para feedback visual
    const itemId = line.get('item_id')?.value;
    this.highlightedItemId.set(itemId);
    setTimeout(() => this.highlightedItemId.set(null), 1500);

    this.activeScan.set(null);
    this.scanQty.set(1);
    this.resetScanInput();
  }

  cancelScan() {
    this.activeScan.set(null);
    this.scanError.set('');
    this.resetScanInput();
  }

  private resetScanInput() {
    this.scanCode.set('');
    setTimeout(() => this.scanInputRef?.nativeElement.focus(), 0);
  }
}