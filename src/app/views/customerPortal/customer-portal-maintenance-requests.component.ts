import { CommonModule, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomerPortalMaintenanceRequest, CustomerPortalWorkspaceService } from './customer-portal-workspace.service';
import { CustomerPortalUserContextService } from './customer-portal-user-context.service';
import { workspaceStyles } from './customer-portal-contracts.component';

@Component({
  selector: 'app-customer-portal-maintenance-requests', standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  template: `<section class="portal-workspace"><div class="heading"><div><h1>Maintenance Requests</h1><p>Submit a preferred service schedule. It is not a confirmed appointment.</p></div><a class="primary-action" routerLink="/customer-portal/maintenance/new">New Request</a></div>
  <p *ngIf="error" class="error">{{error}}</p><p *ngIf="loading" class="state">Loading maintenance requests…</p>
  <div class="table-card" *ngIf="!loading"><div class="filters"><input [(ngModel)]="search" placeholder="Search requests"><select [(ngModel)]="status"><option value="">All statuses</option><option *ngFor="let item of statuses" [value]="item">{{format(item)}}</option></select></div>
  <table *ngIf="filtered.length;else empty"><thead><tr><th>Request ID</th><th>Request date</th><th>Asset user</th><th>Asset</th><th>Type</th><th>Subject</th><th>Preferred schedule</th><th>Confirmed schedule</th><th>Priority</th><th>Status</th></tr></thead><tbody><tr *ngFor="let item of filtered"><td><a [routerLink]="['/customer-portal/maintenance', item.Id]">{{item.MaintenanceRequestNo || ('#'+item.Id)}}</a></td><td>{{item.RequestedAt | date:'mediumDate'}}</td><td>{{item.AssetUserDisplayName || '—'}}</td><td>{{item.AssetDisplayName}}</td><td>{{item.MaintenanceTypeDisplayName}}</td><td>{{item.Subject}}</td><td>{{item.PreferredDate | date:'mediumDate'}} · {{format(item.PreferredTimeSlot)}}<br><small>{{format(item.PreferredServiceMode)}}</small></td><td>{{item.ConfirmedScheduledAt ? (item.ConfirmedScheduledAt | date:'medium') : '—'}}</td><td>{{format(item.PriorityCode)}}</td><td><span class="status">{{format(item.StatusCode)}}</span></td></tr></tbody></table><ng-template #empty><p class="state">No maintenance requests match the current filters.</p></ng-template></div></section>`,
  styles: [workspaceStyles, `.primary-action{padding:.7rem 1rem;border-radius:.45rem;background:#1d6f8c;color:#fff;text-decoration:none;font-weight:700}.filters{display:flex;gap:.75rem;padding:1rem}.filters input,.filters select{padding:.55rem;border:1px solid var(--surface-border);border-radius:.35rem}.status{font-weight:700}@media(max-width:700px){table{min-width:1100px}.filters{flex-direction:column}}`]
})
export class CustomerPortalMaintenanceRequestsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef); requests: CustomerPortalMaintenanceRequest[]=[]; loading=true; error=''; search=''; status='';
  constructor(private readonly workspace: CustomerPortalWorkspaceService, private readonly context: CustomerPortalUserContextService) {}
  ngOnInit(): void { this.context.selectedAssetUserId$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load()); }
  get statuses(): string[] { return [...new Set(this.requests.map(item => item.StatusCode).filter(Boolean))]; }
  get filtered(): CustomerPortalMaintenanceRequest[] { const q=this.search.trim().toLowerCase(); return this.requests.filter(item => (!this.status || item.StatusCode===this.status) && (!q || [item.MaintenanceRequestNo,item.Subject,item.AssetDisplayName,item.MaintenanceTypeDisplayName].join(' ').toLowerCase().includes(q))); }
  format(value?: string): string { return (value||'—').replaceAll('_',' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase()); }
  private load(): void { this.loading=true; this.workspace.maintenanceRequests().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({next: items => this.requests=items||[], error:()=>{this.error='Maintenance requests could not be loaded.';this.loading=false;}, complete:()=>this.loading=false}); }
}
