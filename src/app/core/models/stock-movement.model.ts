import { Product } from './product.model';
import { User } from './user.model';

export type MovementType = 'in' | 'out' | 'adjustment_in' | 'adjustment_out';

export interface StockMovement {
  id: number;
  type: MovementType;
  quantity: number;
  stock_before: number;
  stock_after: number;
  notes?: string;
  movement_date: string;
  product?: Product;
  user?: User;
  created_at: string;
}

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  in:             'Entrada',
  out:            'Salida',
  adjustment_in:  'Ajuste positivo',
  adjustment_out: 'Ajuste negativo',
};