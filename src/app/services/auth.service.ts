import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8081';

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/auth/login`, { username, password }).pipe(
      tap(response => {
        if (response && response.success) {
          localStorage.setItem('success', response.success);
          localStorage.setItem('username', username);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('success');
    localStorage.removeItem('username');
  }

  getStatus(): boolean | null {
    return localStorage.getItem('success') == 'true';
  }

  getUsername(): string | null {
    return localStorage.getItem('username');
  }

  isAuthenticated(): boolean {
    return !!this.getStatus();
  }
}
