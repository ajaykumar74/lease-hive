import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountingPeriodsService } from './accounting-periods.service';

@Component({ selector: 'app-accounting-periods', templateUrl: './accounting-periods.component.html', styleUrls: ['./accounting-periods.component.scss'], standalone: false })
export class AccountingPeriodsComponent implements OnInit {
    activeTab = 'years'; loading = false; error = ''; message = '';
    data: any = { FinancialYears: [], Periods: [], AccountOpeningBalances: [], PartyOpeningBalances: [] };
    year: any = this.newYear(); account: any = this.newAccount(); party: any = this.newParty();
    filter: any = { financialYearId: 0, organisationId: 0, currencyCode: 'INR' };
    constructor(private api: AccountingPeriodsService, private route: ActivatedRoute, private router: Router) {}
    ngOnInit(): void { const url = this.router.url; this.activeTab = url.includes('account-opening-balances') ? 'account' : url.includes('party-opening-balances') ? 'party' : url.includes('accounting-periods') ? 'periods' : 'years'; this.load(); }
    load(): void { this.loading = true; this.api.get(this.filter.financialYearId || undefined, this.filter.organisationId || undefined).subscribe({ next: r => { this.data = r.data; this.loading = false; }, error: e => this.fail(e) }); }
    editYear(x: any): void { this.year = { ...x, StartDate: this.date(x.StartDate), EndDate: this.date(x.EndDate) }; this.activeTab = 'years'; }
    editAccount(x: any): void { if (x.Status === 'DRAFT') { this.account = { ...x }; this.activeTab = 'account'; } }
    editParty(x: any): void { if (x.Status === 'DRAFT') { this.party = { ...x, ReferenceDate: this.date(x.ReferenceDate) }; this.activeTab = 'party'; } }
    saveYear(): void { this.save(this.api.saveFinancialYear(this.year), () => this.year = this.newYear()); }
    saveAccount(): void { this.save(this.api.saveAccountBalance(this.account), () => this.account = this.newAccount()); }
    saveParty(): void { this.save(this.api.savePartyBalance(this.party), () => this.party = this.newParty()); }
    periodStatus(x: any, status: string): void { this.save(this.api.changePeriodStatus(x, status), () => {}); }
    confirm(): void { this.loading = true; this.api.confirm(+this.filter.financialYearId, +this.filter.organisationId, this.filter.currencyCode).subscribe({ next: r => { this.message = `Confirmed. Debits ${r.data.TotalDebit}; credits ${r.data.TotalCredit}.`; this.load(); }, error: e => this.fail(e) }); }
    private save(request: any, reset: () => void): void { this.loading = true; this.error = ''; request.subscribe({ next: () => { reset(); this.message = 'Saved.'; this.load(); }, error: (e: any) => this.fail(e) }); }
    private fail(e: any): void { this.loading = false; this.error = e?.error?.message || 'The accounting record could not be saved.'; }
    private date(value: any): string { return value ? String(value).slice(0, 10) : ''; }
    private newYear() { return { Code: '', Name: '', StartDate: '', EndDate: '', Status: 'OPEN', IsCurrent: false }; }
    private newAccount() { return { FinancialYearId: 0, OrganisationId: 0, AccountHeadId: 0, CurrencyCode: 'INR', DebitAmount: 0, CreditAmount: 0, Remarks: '' }; }
    private newParty() { return { FinancialYearId: 0, OrganisationId: 0, PartyId: 0, AssetUserId: null, ControlAccountHeadId: 0, CurrencyCode: 'INR', DebitAmount: 0, CreditAmount: 0, ReferenceNumber: '', ReferenceDate: '', Remarks: '' }; }
}
