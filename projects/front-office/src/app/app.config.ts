import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideSafaroApi, provideSessionRestore } from '@safaro/core';

import { environment } from '../environments/environment';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideSafaroApi({ baseUrl: environment.apiBaseUrl }),
    // Reconnexion silencieuse au rechargement via le cookie httpOnly.
    provideSessionRestore(),
  ],
};
