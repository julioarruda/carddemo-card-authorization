import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { NotificationService } from '../services/notification.service';

/**
 * Single funnel for HTTP errors: surfaces a user-facing notification and
 * re-throws so callers can still react. Components never handle raw
 * HttpErrorResponse themselves.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message =
        error.error?.detail ?? error.message ?? 'An unexpected error occurred';
      notifications.error(message);
      return throwError(() => error);
    }),
  );
};
