import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ProductBarcode, ResolvedBarcode } from '../models/product-barcode.model';

interface ApiCollection<T> { data: T[] }

@Injectable({ providedIn: 'root' })
export class BarcodeService {
  private http = inject(HttpClient);
  private url  = environment.apiUrl;

  // Lista los códigos de un producto
  getForProduct(productId: number) {
    return this.http.get<ApiCollection<ProductBarcode>>(
      `${this.url}/products/${productId}/barcodes`
    );
  }

  // Agrega un código a un producto
  create(productId: number, payload: Partial<ProductBarcode>) {
    return this.http.post<{ data: ProductBarcode }>(
      `${this.url}/products/${productId}/barcodes`, payload
    );
  }

  update(barcodeId: number, payload: Partial<ProductBarcode>) {
    return this.http.put<{ data: ProductBarcode }>(
      `${this.url}/barcodes/${barcodeId}`, payload
    );
  }

  delete(barcodeId: number) {
    return this.http.delete(`${this.url}/barcodes/${barcodeId}`);
  }

  // 🔍 Resuelve un código escaneado → producto + factor (para la recepción)
  resolve(code: string) {
    const params = new HttpParams().set('code', code);
    return this.http.get<ResolvedBarcode>(`${this.url}/barcodes/resolve`, { params });
  }
}