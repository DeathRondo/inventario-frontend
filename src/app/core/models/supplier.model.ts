export interface Supplier {
  id: number;
  name: string;
  tax_id: string;
  contact_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  is_active: boolean;
  orders_count?: number;
  created_at: string;
}