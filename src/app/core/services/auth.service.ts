import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  private _token = signal<string | null>(localStorage.getItem('token'));
  private _user  = signal<User | null>(
    JSON.parse(localStorage.getItem('user') ?? 'null')
  );

  token       = this._token.asReadonly();
  currentUser = this._user.asReadonly();
  isLoggedIn  = computed(() => !!this._token());
  isAdmin     = computed(() => this._user()?.role === 'admin');

  login(email: string, password: string) {
    return this.http.post<{ token: string; user: User }>(
      `${environment.apiUrl}/login`, { email, password }
    ).pipe(
      tap(({ token, user }) => {
        this._token.set(token);
        this._user.set(user);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      })
    );
  }

  logout() {
    this.http.post(`${environment.apiUrl}/logout`, {}).subscribe();
    this._token.set(null);
    this._user.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}