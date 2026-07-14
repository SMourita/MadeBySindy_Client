import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isApi = request.url.startsWith('/api/');
  const isRefresh = request.url.endsWith('/auth/refresh');
  let outgoing = request;
  if (isApi) {
    outgoing = auth.token
      ? request.clone({ withCredentials: true, setHeaders: { Authorization: `Bearer ${auth.token}` } })
      : request.clone({ withCredentials: true });
  }
  return next(outgoing).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!isApi || isRefresh || error.status !== 401 || !auth.token) return throwError(() => error);
      return auth.refresh().pipe(
        switchMap(() => next(request.clone({
          withCredentials: true,
          setHeaders: { Authorization: `Bearer ${auth.token}` },
        }))),
        catchError((refreshError) => {
          auth.clear();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
