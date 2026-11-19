import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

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
    provideRouter(routes),
    provideAppInitializer(() => inject(StorageService).init()),
  ]
};
