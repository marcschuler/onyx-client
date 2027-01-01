import {Routes} from '@angular/router';

// developer pages, only in dev builds (ng serve). Same check as isDevMode(), but written inline so that
// production builds (where the CLI defines ngDevMode as false) drop the route and its chunk completely
const devRoutes: Routes = (typeof ngDevMode === 'undefined' || ngDevMode) ? [{
  path: 'test/ui',
  loadComponent: () => import('@features/ui-test/ui-test').then(x => x.UiTest)
}] : [];

export const routes: Routes = [...devRoutes, {
  path: 'settings',
  loadComponent: () => import('@features/settings/settings').then(s => s.Settings),
}, {
  path: 'welcome',
  loadComponent: () => import('@features/onboarding/welcome').then(x => x.Welcome)
},{
  path: '',
  loadComponent: () => import('./shell/main/main').then(x => x.Main)
}];
