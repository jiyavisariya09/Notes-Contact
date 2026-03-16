import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { User } from '../_classes/user';
import { LoginData } from '../_classes/login-data';

@Injectable({ providedIn: 'root' })
export class AuthService {
  authToken: any;
  user: User;
  private jwtHelper = new JwtHelperService();

  constructor(private http: HttpClient) {}

  authenticateUser(loginData: LoginData): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post('http://localhost:3000/users/authenticate', loginData, { headers });
  }

  forgotPassword(email: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post('http://localhost:3000/users/forgot-password', { email }, { headers });
  }

  resetPassword(token: string, password: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post('http://localhost:3000/users/reset-password', { token, password }, { headers });
  }

  storeUserData(token: string, user: any) {
    localStorage.setItem('id_token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this.authToken = token;
    this.user = user;
  }

  logout() {
    this.authToken = null;
    this.user = null;
    localStorage.clear();
  }

  loadToken() {
    this.authToken = localStorage.getItem('id_token');
  }

  loggedIn(): boolean {
    const token = localStorage.getItem('id_token');
    if (!token) return false;
    return !this.jwtHelper.isTokenExpired(token);
  }
}
