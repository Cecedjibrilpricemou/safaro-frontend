import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { authRefreshPost } from '@safaro/api-client';
import { catchError, finalize, map, type Observable, shareReplay, tap, throwError } from 'rxjs';

import { SAFARO_API_CONFIG } from '../config';
import { AuthSession } from './auth-session';

/**
 * Renouvelle l'access token via `POST /auth/refresh`. Le refresh token part
 * tout seul dans le cookie httpOnly (l'intercepteur ajoute `withCredentials`
 * sur /auth/*) : aucun corps n'est nécessaire.
 *
 * Un seul appel à la fois : si dix requêtes reçoivent un 401 en même temps,
 * elles partagent le même renouvellement. Sans cela, la rotation côté API
 * révoquerait le token du premier appel et les suivants déclencheraient la
 * détection de vol (révocation de toutes les sessions de l'utilisateur).
 */
@Injectable({ providedIn: 'root' })
export class TokenRefresher {
  private readonly http = inject(HttpClient);
  private readonly session = inject(AuthSession);
  private readonly config = inject(SAFARO_API_CONFIG);

  private inFlight: Observable<string> | null = null;

  refresh(): Observable<string> {
    this.inFlight ??= authRefreshPost(this.http, this.config.baseUrl).pipe(
      map((response) => response.body.accessToken),
      tap((accessToken) => this.session.setAccessToken(accessToken)),
      catchError((error: unknown) => {
        this.session.clear();
        return throwError(() => error);
      }),
      finalize(() => {
        this.inFlight = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.inFlight;
  }
}
