import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { routes } from './app.routes';
import {provideHttpClient} from '@angular/common/http';
import {StorageService} from './services/storage.service';
import {provideDefaultRestErrorHandler} from './services/rest/rest-service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideDefaultRestErrorHandler(),
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // hash routing: the packaged app is loaded from file://, where path-based routes can't resolve
    provideRouter(routes, withHashLocation()),
    provideAppInitializer(() => inject(StorageService).init()),
  ]
};
