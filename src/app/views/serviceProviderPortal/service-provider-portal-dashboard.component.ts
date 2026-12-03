import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ServiceProviderPortalDashboard, ServiceProviderPortalService } from './service-provider-portal.service';

@Component({
    selector: 'app-service-provider-portal-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
      <section class="portal-workspace"><div class="heading"><div><h1>Service Provider Portal</h1><p>Assigned maintenance work, execution and invoices.</p></div></div>
      <p *ngIf="loading">Loading dashboard…</p><p *ngIf="error" class="error">{{ error }}</p>
      <div *ngIf="dashboard" class="metrics"><a routerLink="/service-provider/work-orders"><strong>{{dashboard.NewWorkOrderCount}}</strong><span>New work orders</span></a><a routerLink="/service-provider/work-orders"><strong>{{dashboard.PendingEstimateApprovalCount}}</strong><span>Estimates awaiting approval</span></a><a routerLink="/service-provider/work-orders"><strong>{{dashboard.WorkInProgressCount}}</strong><span>In progress</span></a><a routerLink="/service-provider/invoices"><strong>{{dashboard.SubmittedInvoiceCount}}</strong><span>Submitted invoices</span></a></div></section>`,
    styles: [`.portal-workspace{padding:1.5rem}.heading{margin-bottom:1.5rem}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem}.metrics a{padding:1rem;border:1px solid var(--surface-border);border-radius:8px;text-decoration:none;color:inherit}.metrics strong,.metrics span{display:block}.metrics strong{font-size:1.8rem}.error{color:#b91c1c}`]
})
export class ServiceProviderPortalDashboardComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    dashboard?: ServiceProviderPortalDashboard;
    loading = true;
    error = '';
    constructor(private readonly portal: ServiceProviderPortalService) {}
    ngOnInit(): void { this.portal.dashboard().pipe(finalize(() => this.loading = false), takeUntilDestroyed(this.destroyRef)).subscribe({ next: value => this.dashboard = value, error: () => this.error = 'Unable to load your service provider dashboard.' }); }
}
