import { CommonModule, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ServiceProviderPortalService, ServiceProviderWorkOrder } from './service-provider-portal.service';

@Component({
    selector: 'app-service-provider-work-orders', standalone: true, imports: [CommonModule, DatePipe, RouterLink],
    template: `<section class="portal-workspace"><div class="heading"><h1>Assigned Work Orders</h1><p>Only work assigned to your service-provider party are shown.</p></div><p *ngIf="loading">Loading work orders…</p><p *ngIf="error" class="error">{{error}}</p><table *ngIf="!loading&&!error"><thead><tr><th>Work order</th><th>Asset</th><th>Maintenance</th><th>Status</th><th>Due</th><th></th></tr></thead><tbody><tr *ngFor="let workOrder of workOrders"><td><a [routerLink]="[workOrder.Id]">{{workOrder.WorkOrderNo}}</a></td><td>{{workOrder.AssetName}}</td><td>{{workOrder.MaintenanceTypeName}}</td><td>{{workOrder.WorkOrderStatusCode}}</td><td>{{workOrder.ExpectedCompletionAt | date:'mediumDate'}}</td><td><a [routerLink]="[workOrder.Id]">Open</a></td></tr><tr *ngIf="!workOrders.length"><td colspan="6">No work orders are assigned to your party.</td></tr></tbody></table></section>`,
    styles: [`.portal-workspace{padding:1.5rem}.heading{margin-bottom:1.5rem}table{width:100%;border-collapse:collapse}th,td{padding:.75rem;border-bottom:1px solid var(--surface-border);text-align:left}a{color:var(--primary-color);font-weight:600;text-decoration:none}.error{color:#b91c1c}`]
})
export class ServiceProviderWorkOrdersComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef); workOrders: ServiceProviderWorkOrder[] = []; loading = true; error = '';
    constructor(private readonly portal: ServiceProviderPortalService) {}
    ngOnInit(): void { this.portal.workOrders().pipe(finalize(() => this.loading = false), takeUntilDestroyed(this.destroyRef)).subscribe({ next: value => this.workOrders = value || [], error: () => this.error = 'Unable to load assigned work orders.' }); }
}
