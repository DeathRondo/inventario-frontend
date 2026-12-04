import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Settings } from '../models/settings.model';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/settings`;

  get() {
    return this.http.get<Settings>(this.url);
  }

  update(payload: Partial<Settings>) {
    return this.http.put<Settings>(this.url, payload);
  }
}