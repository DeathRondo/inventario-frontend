import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Category } from '../models/category.model';

interface ApiCollection<T> { data: T[] }

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/categories`;

  getAll()                                                                                                                                              { return this.http.get<ApiCollection<Category>>(this.url); }
  getOne(id: number)               { return this.http.get<{ data: Category }>(`${this.url}/${id}`); }
  create(payload: Partial<Category>){ return this.http.post<{ data: Category }>(this.url, payload); }
  update(id: number, payload: Partial<Category>) {
    return this.http.put<{ data: Category }>(`${this.url}/${id}`, payload);
  }
  delete(id: number)               { return this.http.delete(`${this.url}/${id}`); }
}