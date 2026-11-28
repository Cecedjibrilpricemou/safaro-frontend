import { InjectionToken } from '@angular/core';

/** Configuration de l'accès à l'API Safaro, fournie par chaque application. */
export interface SafaroApiConfig {
  /** URL racine de l'API, sans slash final (ex. `https://api.safaro.gn`). */
  readonly baseUrl: string;
}

export const SAFARO_API_CONFIG = new InjectionToken<SafaroApiConfig>('SAFARO_API_CONFIG');

/** Supprime les slashs finaux : `baseUrl + '/rides'` ne doit jamais produire `//rides`. */
export function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

/**
 * Une requête n'est traitée comme un appel à l'API Safaro que si son URL
 * commence exactement par `baseUrl/`. Garde-fou : l'access token et les
 * cookies ne doivent jamais partir vers un tiers (tuiles de carte, CDN…).
 */
export function isApiUrl(url: string, baseUrl: string): boolean {
  return url === baseUrl || url.startsWith(`${baseUrl}/`);
}

/** Routes d'authentification : seules à utiliser le cookie httpOnly du refresh token. */
export function isAuthUrl(url: string, baseUrl: string): boolean {
  return url.startsWith(`${baseUrl}/auth/`);
}
