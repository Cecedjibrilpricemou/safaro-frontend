import { HttpErrorResponse, type HttpInterceptorFn, type HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { isApiUrl, isAuthUrl, SAFARO_API_CONFIG } from '../config';
import { AuthSession } from '../session/auth-session';
import { TokenRefresher } from '../session/token-refresher';

function withAccessToken<T>(request: HttpRequest<T>, accessToken: string | null): HttpRequest<T> {
  return accessToken === null ? request : request.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } });
}

/**
 * Intercepteur unique des appels à l'API Safaro :
 *
 * - n'agit QUE sur les URL de l'API (jamais de token envoyé à un tiers) ;
 * - `withCredentials` uniquement sur /auth/* (seules routes qui lisent le
 *   cookie du refresh token, cf. `Path=/auth` côté API) ;
 * - ajoute `Authorization: Bearer` quand une session existe ;
 * - sur un 401 hors /auth/*, renouvelle l'access token une fois puis rejoue
 *   la requête. Si le renouvellement échoue, la session est vidée et l'erreur
 *   remonte (l'application redirige alors vers la connexion).
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const { baseUrl } = inject(SAFARO_API_CONFIG);
  if (!isApiUrl(request.url, baseUrl)) {
    return next(request);
  }

  const session = inject(AuthSession);
  const refresher = inject(TokenRefresher);
  const isAuthRoute = isAuthUrl(request.url, baseUrl);
  const prepared = isAuthRoute ? request.clone({ withCredentials: true }) : request;
  const accessToken = session.accessToken();

  return next(withAccessToken(prepared, accessToken)).pipe(
    catchError((error: unknown) => {
      const canRefresh =
        error instanceof HttpErrorResponse && error.status === 401 && !isAuthRoute && accessToken !== null;
      if (!canRefresh) {
        return throwError(() => error);
      }
      return refresher.refresh().pipe(switchMap((freshToken) => next(withAccessToken(prepared, freshToken))));
    }),
  );
};
