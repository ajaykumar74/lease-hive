import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { FinancialLedgersService } from './financial-ledgers.service';

@Component({ selector: 'app-outstanding-statements', standalone: false, templateUrl: './outstanding-statements.component.html', styleUrl: './financial-ledgers.component.scss' })
export class OutstandingStatementsComponent implements OnInit {
    loading = false; error = ''; view = 'RECEIVABLES';
    request: any = { View: 'RECEIVABLES', CurrencyCode: 'INR', AsOfDate: new Date().toISOString().slice(0, 10), Take: 100, Skip: 0, PartyId: null, AssetUserId: null, OrganisationId: null };
    result: any = { summary: {}, records: [], totalRecords: 0 };
    constructor(private readonly ledgers: FinancialLedgersService, private readonly route: ActivatedRoute) { }
    ngOnInit(): void { this.route.queryParamMap.subscribe(params => { const view = params.get('view')?.toUpperCase(); if (view === 'PAYABLES' || view === 'RECEIVABLES' || view === 'ASSET_USER') { this.view = view; this.request.View = view; } this.load(); }); }
    select(view: string): void { this.view = view; this.request.View = view; if (view !== 'ASSET_USER') this.request.AssetUserId = null; this.load(); }
    load(): void { this.loading = true; this.error = ''; this.ledgers.outstanding(this.request).pipe(finalize(() => this.loading = false)).subscribe({ next: res => this.result = this.normalizeResult(res?.data ?? res), error: err => { this.result = { summary: {}, records: [] }; this.error = err?.error?.message || err?.message || 'Unable to load outstanding statement.'; } }); }
    amount(value: any): number { return Number(value || 0); }
    private normalizeResult(value: any): any {
        const result = value || {};
        const camelCaseKeys = (item: any): any => Object.entries(item || {}).reduce((normalized: any, [key, itemValue]) => ({ ...normalized, [key.charAt(0).toLowerCase() + key.slice(1)]: itemValue }), {});
        const records = result.records ?? result.Records ?? [];
        return { summary: camelCaseKeys(result.summary ?? result.Summary), records: Array.isArray(records) ? records.map(camelCaseKeys) : [], totalRecords: result.totalRecords ?? result.TotalRecords ?? 0 };
    }
}
