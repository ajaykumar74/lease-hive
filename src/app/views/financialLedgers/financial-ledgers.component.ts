import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FinancialLedgersService } from './financial-ledgers.service';

const titles: Record<string, string> = {
    'party': 'Party Accounts', 'asset-users': 'Asset User Accounts', 'general': 'General Ledger', 'assets': 'Asset Ledger', 'bank-book': 'Bank Book', 'cash-book': 'Cash Book'
};

@Component({ selector: 'app-financial-ledgers', standalone: false, templateUrl: './financial-ledgers.component.html', styleUrl: './financial-ledgers.component.scss' })
export class FinancialLedgersComponent implements OnInit {
    ledgerType = 'general'; title = 'General Ledger'; loading = false; error = '';
    result: any = { summary: {}, records: [], totalRecords: 0 };
    request: any = { CurrencyCode: 'INR', Take: 50, Skip: 0, FromDate: '', ToDate: '', PartyId: null, AssetUserId: null, AssetId: null, AccountHeadId: null, AccountGroupId: null, ContractId: null };
    constructor(private readonly route: ActivatedRoute, private readonly router: Router, private readonly ledgers: FinancialLedgersService) { }

    ngOnInit(): void {
        this.ledgerType = this.route.parent?.snapshot.paramMap.get('ledgerType') || 'general';
        if (!titles[this.ledgerType]) { this.router.navigate(['/billing-finance/financial-ledgers/general']); return; }
        this.title = titles[this.ledgerType];
        const qp = this.route.snapshot.queryParams;
        ['PartyId', 'AssetUserId', 'AssetId', 'ContractId'].forEach(key => { if (qp[key]) this.request[key] = Number(qp[key]); });
        this.load();
    }

    get showParty(): boolean { return this.ledgerType === 'party'; }
    get showAssetUser(): boolean { return this.ledgerType === 'asset-users'; }
    get showAsset(): boolean { return this.ledgerType === 'assets'; }

    load(): void {
        this.loading = true; this.error = '';
        this.ledgers.get(this.ledgerType, this.request).subscribe({
            next: response => this.result = response.data,
            error: error => { this.result = { summary: {}, records: [], totalRecords: 0 }; this.error = error?.error?.message || error?.message || 'Unable to load the ledger.'; },
            complete: () => this.loading = false
        });
    }

    clear(): void { const currency = this.request.CurrencyCode; this.request = { CurrencyCode: currency, Take: 50, Skip: 0 }; this.load(); }
    export(): void {
        this.ledgers.export(this.ledgerType, this.request).subscribe(blob => {
            const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${this.ledgerType}-ledger.csv`; anchor.click(); URL.revokeObjectURL(url);
        });
    }
    amount(value: any): number { return Number(value || 0); }
}
