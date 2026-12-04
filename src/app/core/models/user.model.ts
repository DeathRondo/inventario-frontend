export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'operator';
  is_active: boolean;
  created_at: string;
}