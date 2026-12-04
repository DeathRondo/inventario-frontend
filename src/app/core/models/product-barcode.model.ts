export interface ProductBarcode {
  id: number;
  barcode: string;
  unit_factor: number;
  description?: string;
  is_default: boolean;
}

// Respuesta del endpoint resolve (lo usaremos en la recepción más adelante)
export interface ResolvedBarcode {
  product: {
    id: number;
    name: string;
    sku: string;
    current_stock: number;
    unit: string;
    [key: string]: any;
  };
  barcode: string;
  unit_factor: number;
  description?: string;
}