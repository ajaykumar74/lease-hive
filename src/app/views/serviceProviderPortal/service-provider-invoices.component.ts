import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ServiceProviderInvoice, ServiceProviderPortalService } from './service-provider-portal.service';

@Component({
    selector: 'app-service-provider-invoices', standalone: true, imports: [CommonModule, CurrencyPipe, DatePipe],
    template: `<section class="portal-workspace"><div class="heading"><h1>Maintenance Invoices</h1><p>Invoices for work completed by your assigned provider party.</p></div><p *ngIf="loading">Loading invoices…</p><p *ngIf="error" class="error">{{error}}</p><table *ngIf="!loading&&!error"><thead><tr><th>Invoice</th><th>Work order</th><th>Date</th><th>Status</th><th>Total</th></tr></thead><tbody><tr *ngFor="let invoice of invoices"><td>{{invoice.SupplierInvoiceNo}}</td><td>{{invoice.WorkOrderNo}}</td><td>{{invoice.InvoiceDate | date:'mediumDate'}}</td><td>{{invoice.Status}}</td><td>{{invoice.TotalAmount | currency:invoice.CurrencyCode}}</td></tr><tr *ngIf="!invoices.length"><td colspan="5">No maintenance invoices are available.</td></tr></tbody></table></section>`,
    styles: [`.portal-workspace{padding:1.5rem}.heading{margin-bottom:1.5rem}table{width:100%;border-collapse:collapse}th,td{padding:.75rem;border-bottom:1px solid var(--surface-border);text-align:left}.error{color:#b91c1c}`]
})
export class ServiceProviderInvoicesComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef); invoices: ServiceProviderInvoice[] = []; loading = true; error = '';
    constructor(private readonly portal: ServiceProviderPortalService) {}
    ngOnInit(): void { this.portal.invoices().pipe(finalize(() => this.loading = false), takeUntilDestroyed(this.destroyRef)).subscribe({ next: value => this.invoices = value || [], error: () => this.error = 'Unable to load maintenance invoices.' }); }
}
