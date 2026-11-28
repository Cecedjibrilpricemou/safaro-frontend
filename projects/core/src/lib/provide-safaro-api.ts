import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { type EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { provideApiConfiguration } from '@safaro/api-client';
import { firstValueFrom, timeout } from 'rxjs';

import { normalizeBaseUrl, SAFARO_API_CONFIG, type SafaroApiConfig } from './config';
import { authInterceptor } from './http/auth.interceptor';
import { TokenRefresher } from './session/token-refresher';

/** Délai maximal de restauration de session au démarrage (réseau 2G/3G). */
const SESSION_RESTORE_TIMEOUT_MS = 5_000;

/**
 * Branche une application sur l'API Safaro : HttpClient (fetch), intercepteur
 * d'authentification et configuration du client généré.
 */
export function provideSafaroApi(config: SafaroApiConfig): EnvironmentProviders {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  return makeEnvironmentProviders([
    { provide: SAFARO_API_CONFIG, useValue: { baseUrl } satisfies SafaroApiConfig },
    provideApiConfiguration(baseUrl),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
  ]);
}

/**
 * Au démarrage, tente de reconstruire la session à partir du cookie httpOnly
 * (`/auth/refresh`). Un échec (pas de cookie, cookie expiré, réseau) n'est
 * pas une erreur : l'utilisateur est simplement non connecté. Borné dans le
 * temps pour ne jamais bloquer l'affichage sur un réseau lent.
 */
export function provideSessionRestore(): EnvironmentProviders {
  return provideAppInitializer(async () => {
    const refresher = inject(TokenRefresher);
    try {
      await firstValueFrom(refresher.refresh().pipe(timeout(SESSION_RESTORE_TIMEOUT_MS)));
    } catch {
      // Non connecté : cas normal au premier lancement.
    }
  });
}
