import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  const token  = auth.getToken();
  const userId = auth.getUserId();

  if (token) {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (userId) headers['X-Auth-UserId'] = String(userId);
    req = req.clone({ setHeaders: headers });
  }

  return next(req).pipe(
    catchError(err => {
      if (err.status === 401) {
        alert("Your login session expired. Please login again.");
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
