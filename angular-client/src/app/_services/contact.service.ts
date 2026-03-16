import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private base = 'http://localhost:3000/contacts';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private headers(): HttpHeaders {
    this.authService.loadToken();
    return new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': this.authService.authToken });
  }

  getContacts(page: number = 1): Observable<any> {
    return this.http.get(`${this.base}?page=${page}`, { headers: this.headers() });
  }

  searchUsers(q: string): Observable<any> {
    return this.http.get(`${this.base}/search?q=${q}`, { headers: this.headers() });
  }

  addContact(contactUserId: string, nickname: string): Observable<any> {
    return this.http.post(this.base, { contactUserId, nickname }, { headers: this.headers() });
  }

  updateContact(id: string, nickname: string): Observable<any> {
    return this.http.put(`${this.base}/${id}`, { nickname }, { headers: this.headers() });
  }

  deleteContact(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`, { headers: this.headers() });
  }
}
