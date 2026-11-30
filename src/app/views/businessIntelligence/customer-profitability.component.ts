import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { CurrencyDefaultService } from '@/shared/currency-default.service';
import { CustomerProfitabilityItem, ProfitabilityService } from './profitability/profitability.service';

@Component({ standalone: true, imports: [CommonModule, RouterModule, FormsModule, ButtonModule, InputTextModule, TableModule, TagModule], template: `
<section class="card"><div class="bi-page-header"><div class="bi-page-header__caption"><h2>Customer profitability</h2><small>Contract snapshots only; asset profitability is not added to customer totals.</small></div><div class="bi-page-header__actions"><input pInputText [(ngModel)]="currencyCode" maxlength="10" placeholder="Currency" /><button pButton label="Apply" icon="pi pi-filter" (click)="load()"></button></div></div>
<p-table [value]="records" [loading]="loading" [paginator]="true" [rows]="25" responsiveLayout="scroll" class="mt-3"><ng-template pTemplate="header"><tr><th>Customer</th><th>Contracts</th><th>Assets</th><th>Capital deployed</th><th>Original profit</th><th>Current profit</th><th>Variance</th><th>Margin</th><th>Invoiced</th><th>Collections</th><th>Outstanding</th><th>Data quality</th></tr></ng-template><ng-template pTemplate="body" let-x><tr><td><a [routerLink]="['/business/business-intelligence/customers',x.customerId]" [queryParams]="{currencyCode:currencyCode}">{{x.customerName}}</a></td><td>{{x.activeContracts}}</td><td>{{x.activeAssets}}</td><td>{{money(x.netCapitalDeployed)}}</td><td>{{money(x.originalExpectedProfit)}}</td><td [class.text-red-500]="x.currentExpectedProfit < 0">{{money(x.currentExpectedProfit)}}</td><td [class.text-red-500]="x.profitVariance < 0">{{money(x.profitVariance)}}</td><td>{{percent(x.profitMarginPercentage)}}</td><td>{{money(x.invoicedRevenue)}}</td><td>{{money(x.collections)}}</td><td>{{money(x.outstandingAmount)}}</td><td><p-tag [value]="x.dataCompletenessCode" [severity]="x.dataCompletenessCode==='COMPLETE'?'success':'warn'"></p-tag></td></tr></ng-template><ng-template pTemplate="emptymessage"><tr><td colspan="12" class="text-center p-5">No eligible customer profitability snapshots are available.</td></tr></ng-template></p-table></section>` })
export class CustomerProfitabilityComponent implements OnInit {
    records: CustomerProfitabilityItem[] = []; loading = false; currencyCode = '';
    constructor(private readonly service: ProfitabilityService, private readonly currency: CurrencyDefaultService, private readonly route: ActivatedRoute) {}
    ngOnInit(): void { this.currencyCode = this.route.snapshot.queryParamMap.get('currencyCode') || this.currency.getDefaultCurrencyCode(); this.load(); }
    load(): void { if (!this.currencyCode) return; this.loading = true; this.service.searchCustomers({ skip: 0, take: 100, currencyCode: this.currencyCode }).subscribe({ next: x => this.records = x.data?.records ?? [], error: () => this.records = [], complete: () => this.loading = false }); }
    money(v?: number): string { return v == null ? 'Not available' : new Intl.NumberFormat(undefined, { style: 'currency', currency: this.currencyCode || 'USD' }).format(v); }
    percent(v?: number): string { return v == null ? 'Not available' : `${v.toFixed(2)}%`; }
}
