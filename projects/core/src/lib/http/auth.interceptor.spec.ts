import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { SAFARO_API_CONFIG } from '../config';
import { AuthSession } from '../session/auth-session';
import { authInterceptor } from './auth.interceptor';

const API = 'http://localhost:3000';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: AuthSession;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SAFARO_API_CONFIG, useValue: { baseUrl: API } },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(AuthSession);
  });

  afterEach(() => {
    backend.verify();
  });

  it('ajoute le Bearer aux appels API quand une session existe', () => {
    session.setAccessToken('access-1');
    void firstValueFrom(http.get(`${API}/rides`));

    const req = backend.expectOne(`${API}/rides`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer access-1');
    expect(req.request.withCredentials).toBe(false);
    req.flush([]);
  });

  it('n’envoie jamais le token ni les cookies à un tiers (ex. tuiles de carte)', () => {
    session.setAccessToken('access-1');
    void firstValueFrom(http.get('https://tile.openstreetmap.org/1/1/1.png'));

    const req = backend.expectOne('https://tile.openstreetmap.org/1/1/1.png');
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.withCredentials).toBe(false);
    req.flush('');
  });

  it('ne confond pas l’API avec un domaine qui la prolonge (localhost:30000)', () => {
    session.setAccessToken('access-1');
    void firstValueFrom(http.get('http://localhost:30000/rides'));

    const req = backend.expectOne('http://localhost:30000/rides');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('active withCredentials uniquement sur /auth/* (cookie du refresh token)', () => {
    void firstValueFrom(http.post(`${API}/auth/otp/verify`, {}));

    const req = backend.expectOne(`${API}/auth/otp/verify`);
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('sur 401, renouvelle le token une seule fois puis rejoue la requête', async () => {
    session.setAccessToken('expired');
    const result = firstValueFrom(http.get<{ id: string }>(`${API}/users/me`));

    backend.expectOne(`${API}/users/me`).flush(null, { status: 401, statusText: 'Unauthorized' });
    const refresh = backend.expectOne(`${API}/auth/refresh`);
    expect(refresh.request.withCredentials).toBe(true);
    refresh.flush({ accessToken: 'fresh' });

    const retried = backend.expectOne(`${API}/users/me`);
    expect(retried.request.headers.get('Authorization')).toBe('Bearer fresh');
    retried.flush({ id: 'user-1' });

    await expect(result).resolves.toEqual({ id: 'user-1' });
    expect(session.accessToken()).toBe('fresh');
  });

  it('partage un seul renouvellement entre plusieurs 401 simultanés', async () => {
    session.setAccessToken('expired');
    const first = firstValueFrom(http.get(`${API}/rides`));
    const second = firstValueFrom(http.get(`${API}/users/me`));

    for (const req of backend.match((r) => r.url === `${API}/rides` || r.url === `${API}/users/me`)) {
      req.flush(null, { status: 401, statusText: 'Unauthorized' });
    }
    // Un seul appel /auth/refresh : la rotation côté API révoque l'ancien token.
    backend.expectOne(`${API}/auth/refresh`).flush({ accessToken: 'fresh' });
    for (const req of backend.match((r) => r.url === `${API}/rides` || r.url === `${API}/users/me`)) {
      expect(req.request.headers.get('Authorization')).toBe('Bearer fresh');
      req.flush({});
    }

    await expect(Promise.all([first, second])).resolves.toHaveLength(2);
  });

  it('vide la session et propage l’erreur si le renouvellement échoue', async () => {
    session.setAccessToken('expired');
    const result = firstValueFrom(http.get(`${API}/rides`));

    backend.expectOne(`${API}/rides`).flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne(`${API}/auth/refresh`)
      .flush({ error: { code: 'INVALID_REFRESH_TOKEN' } }, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(session.isAuthenticated()).toBe(false);
  });

  it('ne tente pas de renouvellement sans session (évite les boucles)', async () => {
    const result = firstValueFrom(http.get(`${API}/rides`));

    backend.expectOne(`${API}/rides`).flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    backend.expectNone(`${API}/auth/refresh`);
  });

  it('ne renouvelle pas sur un 401 d’une route /auth/*', async () => {
    session.setAccessToken('access-1');
    const result = firstValueFrom(http.post(`${API}/auth/logout`, {}));

    backend.expectOne(`${API}/auth/logout`).flush(null, { status: 401, statusText: 'Unauthorized' });

    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    backend.expectNone(`${API}/auth/refresh`);
  });

  it('propage les autres erreurs sans renouvellement', async () => {
    session.setAccessToken('access-1');
    const result = firstValueFrom(http.get(`${API}/rides`));

    backend.expectOne(`${API}/rides`).flush(null, { status: 403, statusText: 'Forbidden' });

    await expect(result).rejects.toMatchObject({ status: 403 });
    backend.expectNone(`${API}/auth/refresh`);
  });
});
