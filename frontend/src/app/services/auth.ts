import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private API_URL = 'http://127.0.0.1:8000/api';

  isLoggedIn = signal<boolean>(!!sessionStorage.getItem('access_token'));

  constructor(private http: HttpClient) {}

  login(username: string, password: string) {
    return this.http.post<any>(`${this.API_URL}/login/`, {
      username,
      password,
    });
  }

  getToken() {
    return sessionStorage.getItem('access_token');
  }

  verifyToken() {
    const token = this.getToken();

    return this.http.post(`${this.API_URL}/token/verify/`, {
      token,
    });
  }

  saveToken(token: string) {
    sessionStorage.setItem('access_token', token);
    localStorage.removeItem('access_token');
    this.isLoggedIn.set(true);
  }

  logout() {
    sessionStorage.removeItem('access_token');
    localStorage.removeItem('access_token');
    this.isLoggedIn.set(false);
  }
}