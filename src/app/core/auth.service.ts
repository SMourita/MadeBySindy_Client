import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';
import { AuthResponse, User } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userSubject = new BehaviorSubject<User | null>(null);
  private accessToken: string | null = null;
  private refreshRequest: Observable<AuthResponse> | null = null;

  readonly user$ = this.userSubject.asObservable();
  get user(): User | null { return this.userSubject.value; }
  get token(): string | null { return this.accessToken; }

  register(input: { email: string; display_name: string; password: string }): Observable<User> {
    return this.http.post<AuthResponse>('/api/v1/auth/register', input).pipe(
      tap((response) => this.accept(response)),
      map((response) => response.user),
    );
  }

  login(input: { email: string; password: string }): Observable<User> {
    return this.http.post<AuthResponse>('/api/v1/auth/login', input).pipe(
      tap((response) => this.accept(response)),
      map((response) => response.user),
    );
  }

  refresh(): Observable<AuthResponse> {
    if (!this.refreshRequest) {
      this.refreshRequest = this.http.post<AuthResponse>('/api/v1/auth/refresh', {}).pipe(
        tap((response) => this.accept(response)),
        finalize(() => { this.refreshRequest = null; }),
        shareReplay(1),
      );
    }
    return this.refreshRequest;
  }

  ensureUser(): Observable<User | null> {
    if (this.user && this.accessToken) return of(this.user);
    return this.refresh().pipe(
      map((response) => response.user),
      catchError(() => {
        this.clear();
        return of(null);
      }),
    );
  }

  updateProfile(display_name: string): Observable<User> {
    return this.http.patch<User>('/api/v1/auth/me', { display_name }).pipe(
      tap((user) => this.userSubject.next(user)),
    );
  }

  logout(): void {
    this.http.post<void>('/api/v1/auth/logout', {}).pipe(catchError(() => of(undefined))).subscribe();
    this.clear();
  }

  clear(): void {
    this.accessToken = null;
    this.userSubject.next(null);
  }

  private accept(response: AuthResponse): void {
    this.accessToken = response.access_token;
    this.userSubject.next(response.user);
  }
}

