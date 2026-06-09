import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface AuthUser { id: string; email: string; name: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<AuthUser | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = () => !!this._user();

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('aura_user');
    if (stored) this._user.set(JSON.parse(stored));
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API_URL}/auth/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem('aura_token', res.token);
        localStorage.setItem('aura_user', JSON.stringify(res.user));
        this._user.set(res.user);
      }),
      catchError(err => throwError(() => err.error?.message || 'Login failed'))
    );
  }

  register(name: string, email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API_URL}/auth/register`, { name, email, password }).pipe(
      tap(res => {
        localStorage.setItem('aura_token', res.token);
        localStorage.setItem('aura_user', JSON.stringify(res.user));
        this._user.set(res.user);
      }),
      catchError(err => throwError(() => err.error?.message || 'Registration failed'))
    );
  }

  logout(): void {
    localStorage.removeItem('aura_token');
    localStorage.removeItem('aura_user');
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null { return localStorage.getItem('aura_token'); }
}
