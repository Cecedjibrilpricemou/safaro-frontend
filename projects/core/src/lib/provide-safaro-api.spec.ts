import { ApplicationInitStatus } from '@angular/core';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiConfiguration } from '@safaro/api-client';

import { isApiUrl, isAuthUrl, normalizeBaseUrl, SAFARO_API_CONFIG } from './config';
import { provideSafaroApi, provideSessionRestore } from './provide-safaro-api';
import { AuthSession } from './session/auth-session';

describe('configuration de l’API', () => {
  it('normalise l’URL racine (slashs finaux retirés)', () => {
    expect(normalizeBaseUrl('https://api.safaro.gn///')).toBe('https://api.safaro.gn');
  });

  it('reconnaît uniquement les URL de l’API et ses routes /auth', () => {
    const base = 'https://api.safaro.gn';
    expect(isApiUrl('https://api.safaro.gn', base)).toBe(true);
    expect(isApiUrl('https://api.safaro.gn/rides', base)).toBe(true);
    expect(isApiUrl('https://api.safaro.gn.evil.example/rides', base)).toBe(false);
    expect(isAuthUrl('https://api.safaro.gn/auth/refresh', base)).toBe(true);
    expect(isAuthUrl('https://api.safaro.gn/rides', base)).toBe(false);
  });

  it('provideSafaroApi configure le jeton et le client généré avec la même URL normalisée', () => {
    TestBed.configureTestingModule({ providers: [provideSafaroApi({ baseUrl: 'http://localhost:3000/' })] });

    expect(TestBed.inject(SAFARO_API_CONFIG).baseUrl).toBe('http://localhost:3000');
    expect(TestBed.inject(ApiConfiguration).rootUrl).toBe('http://localhost:3000');
  });
});

describe('provideSessionRestore', () => {
  async function bootstrap(): Promise<{ backend: HttpTestingController; init: Promise<unknown> }> {
    TestBed.configureTestingModule({
      providers: [
        provideSafaroApi({ baseUrl: 'http://localhost:3000' }),
        provideHttpClientTesting(),
        provideSessionRestore(),
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    const init = TestBed.inject(ApplicationInitStatus).donePromise;
    return { backend, init };
  }

  it('restaure la session à partir du cookie au démarrage', async () => {
    const { backend, init } = await bootstrap();

    backend.expectOne('http://localhost:3000/auth/refresh').flush({ accessToken: 'restored' });
    await init;

    expect(TestBed.inject(AuthSession).accessToken()).toBe('restored');
  });

  it('démarre non connecté, sans erreur, si aucun cookie valide', async () => {
    const { backend, init } = await bootstrap();

    backend
      .expectOne('http://localhost:3000/auth/refresh')
      .flush({ error: { code: 'INVALID_REFRESH_TOKEN' } }, { status: 401, statusText: 'Unauthorized' });

    await expect(init).resolves.toBeUndefined();
    expect(TestBed.inject(AuthSession).isAuthenticated()).toBe(false);
  });
});
