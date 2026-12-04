import { Category } from './category.model';

export interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  unit: string;
  cost_price?: number;
  current_stock: number;
  min_stock: number;
  is_active: boolean;
  is_low_stock: boolean;
  category?: Category;
  category_id: number;
  created_at: string;
}