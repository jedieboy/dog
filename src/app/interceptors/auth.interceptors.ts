import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse
} from '@angular/common/http';
import { AuthService } from '../services/auth';
import { from, Observable, throwError } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private refreshing = false;

  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.url.endsWith('/login') || req.url.endsWith('/refresh') || req.url.endsWith('/register')) {
      return next.handle(req);
    }

    return from(this.auth.getAccessToken()).pipe(
      switchMap(token => {
        if (token) {
          req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
        }
        return next.handle(req).pipe(
          catchError((err: HttpErrorResponse) => {
            if (err.status === 401) {
              return from(this.auth.refreshToken()).pipe(
                switchMap((newTokens: any) => {
                  return from(this.auth.getAccessToken()).pipe(
                    switchMap((newToken) => {
                      const clon = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
                      return next.handle(clon);
                    })
                  );
                }),
                catchError((e) => {
                  this.auth.clearTokens();
                  return throwError(e);
                })
              );
            }
            return throwError(err);
          })
        );
      })
    );
  }
}
