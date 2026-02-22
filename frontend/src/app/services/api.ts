import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Api {
  private baseUrl = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) {}

  getHello() {
    return this.http.get(`${this.baseUrl}/hello/`);
  }

  getUsers(token: string) {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get<{ id: number; username: string }[]>(
      `${this.baseUrl}/api/users/`,
      { headers }
    );
  }
}
