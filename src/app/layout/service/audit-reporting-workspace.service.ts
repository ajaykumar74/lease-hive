import { Injectable, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { isAuditReportingWorkspaceRoute } from '../components/audit-reporting-workspace.config';

/** Maintains the contextual navigation selected from the profile menu. */
@Injectable({ providedIn: 'root' })
export class AuditReportingWorkspaceService {
    readonly active = signal(false);

    constructor(private readonly router: Router) {
        this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event) => {
            if (!isAuditReportingWorkspaceRoute(event.urlAfterRedirects)) {
                this.active.set(false);
            }
        });
    }

    enter(): void { this.active.set(true); }

    exit(): void { this.active.set(false); }
}
