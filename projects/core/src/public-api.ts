/*
 * @safaro/core : socle partagé du front office et du back office
 * (accès sécurisé à l'API, session en mémoire).
 */
export { isApiUrl, isAuthUrl, normalizeBaseUrl, SAFARO_API_CONFIG } from './lib/config';
export type { SafaroApiConfig } from './lib/config';
export { authInterceptor } from './lib/http/auth.interceptor';
export { provideSafaroApi, provideSessionRestore } from './lib/provide-safaro-api';
export { AuthSession } from './lib/session/auth-session';
export { TokenRefresher } from './lib/session/token-refresher';
