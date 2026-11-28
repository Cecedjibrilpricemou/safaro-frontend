import { computed, Injectable, signal } from '@angular/core';
import type { UserProfile } from '@safaro/api-client';

/**
 * Session de l'utilisateur connecté, **en mémoire uniquement**.
 *
 * L'access token (15 min) n'est jamais écrit en localStorage/sessionStorage :
 * une faille XSS ne peut donc pas le voler durablement. Le refresh token, lui,
 * n'est jamais visible du JavaScript : l'API le pose dans un cookie httpOnly
 * (`safaro_rt`). Au rechargement de la page, la session est reconstruite par
 * un appel à `/auth/refresh` (cf. TokenRefresher).
 */
@Injectable({ providedIn: 'root' })
export class AuthSession {
  private readonly accessTokenState = signal<string | null>(null);
  private readonly userState = signal<UserProfile | null>(null);

  readonly accessToken = this.accessTokenState.asReadonly();
  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.accessTokenState() !== null);

  setAccessToken(accessToken: string): void {
    this.accessTokenState.set(accessToken);
  }

  setUser(user: UserProfile): void {
    this.userState.set(user);
  }

  clear(): void {
    this.accessTokenState.set(null);
    this.userState.set(null);
  }
}
