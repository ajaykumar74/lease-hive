import { provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import Aura from '@primeng/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { appRoutes } from './app.routes';
import { JwtModule } from '@auth0/angular-jwt';
import { AuthInterceptor } from '@/shared/auth.inteceptor'; 
import { HTTP_INTERCEPTORS } from '@angular/common/http';

/**
 * Paginator page-size controls live in the page footer. PrimeNG's adaptive
 * positioning can still choose below when the document is taller than the
 * viewport, so place only these option panels above their trigger.
 */
const positionPaginatorPageSizeAbove = (event?: { overlay?: HTMLElement; target?: HTMLElement }): void => {
    queueMicrotask(() => {
        const overlay = event?.overlay;
        const target = event?.target;
        if (!overlay || !target?.classList.contains('p-paginator-rpp-dropdown')) {
            return;
        }

        const targetBounds = target.getBoundingClientRect();
        const top = window.scrollY + targetBounds.top - overlay.offsetHeight - 2;
        overlay.style.top = `${Math.max(window.scrollY + 4, top)}px`;
        overlay.style.marginTop = '0';
        overlay.style.transformOrigin = 'bottom';
    });
};

export const appConfig: ApplicationConfig = {
    providers: [
        provideRouter(appRoutes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }), withEnabledBlockingInitialNavigation()),
        importProvidersFrom(JwtModule.forRoot({
            config: {
              tokenGetter: () => {
                return    localStorage.getItem("jwt");; // Or however you store your token
              },
              allowedDomains: ['https://localhost:44311','http://vlootadmin-001-site1.ptempurl.com','http://vloot.in', 'https://localhost:7273'], // Whitelist your API domain(s) 
            },
          })),
        
        provideHttpClient(withFetch(), withInterceptorsFromDi()),
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
        provideAnimationsAsync(),
        providePrimeNG({
            theme: { preset: Aura, options: { darkModeSelector: '.app-dark' } },
            overlayOptions: { onBeforeShow: positionPaginatorPageSizeAbove }
        }),
       
    ]
};
