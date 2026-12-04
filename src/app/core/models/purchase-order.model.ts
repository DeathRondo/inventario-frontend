import { Product } from './product.model';
import { Supplier } from './supplier.model';
import { User } from './user.model';

export type PurchaseOrderStatus =
  | 'draft' | 'confirmed' | 'partial' | 'complete' | 'cancelled';

export interface PurchaseOrderItem {
  id: number;
  product_id: number;
  product?: Product;
  expected_qty: number;
  received_qty: number;
  pending_qty: number;
  unit_price: number;
  subtotal: number;
}

export interface PurchaseOrder {
  id: number;
  status: PurchaseOrderStatus;
  expected_date?: string;
  notes?: string;
  cancellation_reason?: string;
  supplier?: Supplier;
  user?: User;
  items?: PurchaseOrderItem[];
  items_count?: number;
  total?: number;
  created_at: string;
}

// Etiquetas y colores de cada estado — un solo lugar de verdad
export const PO_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  draft:     'Borrador',
  confirmed: 'Confirmada',
  partial:   'Recibida parcialmente',
  complete:  'Recibida completamente',
  cancelled: 'Cancelada',
};

export const PO_STATUS_COLORS: Record<PurchaseOrderStatus, string> = {
  draft:     'default',
  confirmed: 'primary',
  partial:   'accent',
  complete:  'primary',
  cancelled: 'warn',
};