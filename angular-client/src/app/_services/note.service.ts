import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class NoteService {
  private base = 'http://localhost:3000/notes';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private headers(): HttpHeaders {
    this.authService.loadToken();
    return new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': this.authService.authToken });
  }

  sendNote(recipientId: string, title: string, body: string): Observable<any> {
    return this.http.post(`${this.base}/send`, { recipientId, title, body }, { headers: this.headers() });
  }

  getInbox(params: { from?: string; to?: string; sortField?: string; sortDir?: string; page?: number } = {}): Observable<any> {
    const q = this.buildParams(params);
    return this.http.get(`${this.base}/inbox${q}`, { headers: this.headers() });
  }

  getSent(params: { from?: string; to?: string; sortField?: string; sortDir?: string; page?: number } = {}): Observable<any> {
    const q = this.buildParams(params);
    return this.http.get(`${this.base}/sent${q}`, { headers: this.headers() });
  }

  private buildParams(p: Record<string, string>): string {
    const entries = Object.entries(p).filter(([, v]) => v);
    if (!entries.length) return '';
    return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  }

  getUnreadCount(): Observable<any> {
    return this.http.get(`${this.base}/unread-count`, { headers: this.headers() });
  }

  markRead(id: string): Observable<any> {
    return this.http.put(`${this.base}/${id}/read`, {}, { headers: this.headers() });
  }

  deleteNote(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`, { headers: this.headers() });
  }
}
