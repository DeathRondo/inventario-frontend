import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

interface ApiCollection<T> { data: T[] }

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/users`;

  getAll()    { return this.http.get<ApiCollection<User>>(this.url); }
  getOne(id: number) { return this.http.get<{ data: User }>(`${this.url}/${id}`); }
  create(payload: Partial<User>) { return this.http.post<{ data: User }>(this.url, payload); }
  update(id: number, payload: Partial<User>) {
    return this.http.put<{ data: User }>(`${this.url}/${id}`, payload);
  }
  toggleActive(id: number) {
    return this.http.patch<{ data: User }>(`${this.url}/${id}/toggle-active`, {});
  }
}