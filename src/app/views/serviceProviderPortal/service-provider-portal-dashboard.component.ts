import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { ServiceProviderPortalDashboard, ServiceProviderPortalService } from './service-provider-portal.service';

@Component({
    selector: 'app-service-provider-portal-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './service-provider-portal-dashboard.component.html',
    styleUrls: ['./service-provider-portal-dashboard.component.css']
})
export class ServiceProviderPortalDashboardComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    dashboard?: ServiceProviderPortalDashboard;
    loading = true;
    error = '';

    constructor(
        private readonly loggedInUserService: LoggedInUserService,
        private readonly portal: ServiceProviderPortalService
    ) {}

    ngOnInit(): void {
        this.portal.dashboard().pipe(
            finalize(() => this.loading = false),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe({
            next: value => this.dashboard = value,
            error: () => this.error = 'Unable to load your service provider dashboard.'
        });
    }

    get name(): string {
        return this.loggedInUserService.loggedInUser?.Name
            || this.loggedInUserService.loggedInUser?.Username
            || 'Service provider user';
    }
}
