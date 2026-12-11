import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { FinancialLedgersService } from './financial-ledgers.service';

const titles: Record<string, string> = {
    'party': 'Party Accounts', 'asset-users': 'Asset User Accounts', 'general': 'General Ledger', 'assets': 'Asset Ledger', 'bank-book': 'Bank Book', 'cash-book': 'Cash Book'
};

@Component({ selector: 'app-financial-ledgers', standalone: false, templateUrl: './financial-ledgers.component.html', styleUrl: './financial-ledgers.component.scss' })
export class FinancialLedgersComponent implements OnInit {
    ledgerType = 'general'; title = 'General Ledger'; loading = false; error = '';
    result: any = { summary: {}, records: [], totalRecords: 0 };
    request: any = { CurrencyCode: 'INR', Take: 50, Skip: 0, FromDate: '', ToDate: '', PartyId: null, AssetUserId: null, AssetId: null, AccountHeadId: null, AccountGroupId: null, ContractId: null };
    partyOptions: ISelectItem[] = [];
    assetUserOptions: ISelectItem[] = [];
    assetOptions: ISelectItem[] = [];
    accountOptions: ISelectItem[] = [];
    private loadSequence = 0;
    constructor(private readonly route: ActivatedRoute, private readonly router: Router, private readonly ledgers: FinancialLedgersService, private readonly lookup: LoggedInUserService) { }

    ngOnInit(): void {
        this.route.parent?.paramMap.subscribe(params => this.configureLedger(params.get('ledgerType') || 'general'));
    }

    get showParty(): boolean { return this.ledgerType === 'party'; }
    get showAssetUser(): boolean { return this.ledgerType === 'asset-users'; }
    get showAsset(): boolean { return this.ledgerType === 'assets'; }
    get requiredFilterMessage(): string {
        if (this.showParty && !this.request.PartyId) return 'Select a party to view its account statement.';
        if (this.showAssetUser && !this.request.AssetUserId) return 'Select an asset user to view its account statement.';
        if (this.showAsset && !this.request.AssetId) return 'Select an asset to view its ledger.';
        return '';
    }

    load(): void {
        const loadSequence = ++this.loadSequence;
        if (this.requiredFilterMessage) {
            this.result = { summary: {}, records: [], totalRecords: 0 };
            this.loading = false;
            this.error = '';
            return;
        }

        this.loading = true; this.error = '';
        this.ledgers.get(this.ledgerType, this.request).pipe(
            // RxJS does not invoke `complete` after an error.  Always clear the table overlay
            // so a failed request leaves filters and retry actions available.
            finalize(() => { if (loadSequence === this.loadSequence) this.loading = false; })
        ).subscribe({
            next: response => { if (loadSequence === this.loadSequence) this.result = this.normalizeResult(response?.data ?? response); },
            error: error => { if (loadSequence === this.loadSequence) { this.result = { summary: {}, records: [], totalRecords: 0 }; this.error = error?.error?.message || error?.message || 'Unable to load the ledger.'; } }
        });
    }

    clear(): void { const currency = this.request.CurrencyCode; this.request = { CurrencyCode: currency, Take: 50, Skip: 0 }; this.load(); }
    export(): void {
        this.ledgers.export(this.ledgerType, this.request).subscribe(blob => {
            const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${this.ledgerType}-ledger.csv`; anchor.click(); URL.revokeObjectURL(url);
        });
    }
    amount(value: any): number { return Number(value || 0); }

    private loadPartyOptions(): void {
        this.lookup.getPartyOptions(this.request.PartyId || undefined).subscribe({
            next: options => this.partyOptions = options,
            error: () => this.partyOptions = []
        });
    }

    private loadAssetUserOptions(): void {
        this.lookup.getEntityLookupOptions('asset-users', this.request.AssetUserId || undefined).subscribe({
            next: options => this.assetUserOptions = options,
            error: () => this.assetUserOptions = []
        });
    }

    private loadAssetOptions(): void {
        this.lookup.getEntityLookupOptions('assets', this.request.AssetId || undefined).subscribe({
            next: options => this.assetOptions = options,
            error: () => this.assetOptions = []
        });
    }

    private loadAccountOptions(): void {
        this.lookup.getEntityLookupOptions('journal-accounts', this.request.AccountHeadId || undefined).subscribe({
            next: options => this.accountOptions = options,
            error: () => this.accountOptions = []
        });
    }

    private configureLedger(ledgerType: string): void {
        if (!titles[ledgerType]) {
            this.router.navigate(['/billing-finance/financial-ledgers/general']);
            return;
        }

        this.ledgerType = ledgerType;
        this.title = titles[ledgerType];
        this.partyOptions = [];
        this.assetUserOptions = [];
        this.assetOptions = [];
        this.accountOptions = [];
        this.request = { CurrencyCode: this.request.CurrencyCode || 'INR', Take: 50, Skip: 0, FromDate: '', ToDate: '', PartyId: null, AssetUserId: null, AssetId: null, AccountHeadId: null, AccountGroupId: null, ContractId: null };
        const query = this.route.snapshot.queryParams;
        ['PartyId', 'AssetUserId', 'AssetId', 'ContractId', 'AccountHeadId', 'AccountGroupId'].forEach(key => { if (query[key]) this.request[key] = Number(query[key]); });
        ['FromDate', 'ToDate'].forEach(key => { if (query[key]) this.request[key] = String(query[key]); });
        if (query['CurrencyCode']) this.request.CurrencyCode = String(query['CurrencyCode']);
        this.loadAccountOptions();
        if (this.showParty) this.loadPartyOptions();
        if (this.showAssetUser) this.loadAssetUserOptions();
        if (this.showAsset) this.loadAssetOptions();
        this.load();
    }

    private normalizeResult(value: any): any {
        const result = value || {};
        const summary = result.summary ?? result.Summary ?? {};
        const records = result.records ?? result.Records ?? [];

        return {
            summary: this.camelCaseKeys(summary),
            records: Array.isArray(records) ? records.map(record => this.camelCaseKeys(record)) : [],
            totalRecords: result.totalRecords ?? result.TotalRecords ?? 0
        };
    }

    private camelCaseKeys(value: any): any {
        return Object.entries(value || {}).reduce((normalized: any, [key, item]) => {
            normalized[key.charAt(0).toLowerCase() + key.slice(1)] = item;
            return normalized;
        }, {});
    }
}
