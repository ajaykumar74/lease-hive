import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FinancialReportsService } from './financial-reports.service';
import { downloadXlsx } from '@/views/reports/assets/utilization/xlsx-exporter';

type ReportKind = 'dashboard' | 'trial-balance' | 'profit-loss' | 'balance-sheet';

@Component({ selector: 'app-financial-reports', standalone: false, templateUrl: './financial-reports.component.html', styleUrl: './financial-reports.component.scss' })
export class FinancialReportsComponent implements OnInit {
    kind: ReportKind = 'dashboard'; loading = false; error = ''; result: any = null;
    dashboardChart: any = { labels: [], datasets: [] };
    receivablesAgeingChart: any = { labels: [], datasets: [] }; payablesAgeingChart: any = { labels: [], datasets: [] }; fundingChart: any = { labels: [], datasets: [] };
    request: any = { CurrencyCode: 'INR', FromDate: this.yearStart(), ToDate: this.today(), GroupSummaryOnly: false, OrganisationId: null, FinancialYearId: null, AccountingPeriodId: null, AccountGroupId: null, AccountHeadId: null };
    readonly titles: Record<ReportKind, string> = { dashboard: 'Accounting Dashboard', 'trial-balance': 'Trial Balance', 'profit-loss': 'Income & Expense Statement', 'balance-sheet': 'Balance Sheet' };
    constructor(private readonly reports: FinancialReportsService, private readonly route: ActivatedRoute, private readonly router: Router) { }
    ngOnInit(): void { this.route.data.subscribe(data => { this.kind = data['kind'] || 'dashboard'; this.load(); }); }
    load(): void { this.loading = true; this.error = ''; this.reports.get(this.kind, this.request).subscribe({ next: response => { this.result = this.normalizeResult(response?.data ?? response); this.dashboardChart = this.chart(this.result?.monthlyProfitLoss || []); this.receivablesAgeingChart = this.ageingChart(this.result?.receivablesAgeing || []); this.payablesAgeingChart = this.ageingChart(this.result?.payablesAgeing || []); this.fundingChart = { labels: ['Assets', 'Funding'], datasets: [{ data: [this.amount(this.result?.netAssetBookValue), this.amount(this.result?.assetFundingOutstanding)], backgroundColor: ['#3b82f6', '#f59e0b'] }] }; }, error: error => { this.result = null; this.dashboardChart = { labels: [], datasets: [] }; this.error = error?.error?.message || error?.message || 'Unable to load this financial report.'; }, complete: () => this.loading = false }); }
    navigate(kind: ReportKind): void { this.router.navigate(['/billing-finance/financial-reports', kind]); }
    amount(value: unknown): number { return Number(value || 0); }
    accountBalance(row: any, accountType?: string): number { const signed = this.amount(row?.closingDebit) - this.amount(row?.closingCredit); return accountType === 'LIABILITY' || accountType === 'EQUITY' || row?.accountType === 'LIABILITY' || row?.accountType === 'EQUITY' ? -signed : signed; }
    exportExcel(): void { if (this.result) this.reports.export(this.kind, this.request).subscribe({ next: response => this.download(this.normalizeResult(response?.data ?? this.result)), error: error => this.error = error?.error?.message || error?.message || 'Unable to export this financial report.' }); }
    print(): void { window.print(); }
    drillDown(account: any): void { if (account?.accountHeadId) this.router.navigate(['/billing-finance/financial-ledgers/general'], { queryParams: { AccountHeadId: account.accountHeadId, CurrencyCode: this.request.CurrencyCode, FromDate: this.request.FromDate, ToDate: this.request.ToDate } }); }
    private summary(): Array<[string, string | number]> { if (this.kind === 'trial-balance') return [['Total debit', this.amount(this.result?.totalClosingDebit)], ['Total credit', this.amount(this.result?.totalClosingCredit)], ['Difference', this.amount(this.result?.difference)]]; if (this.kind === 'profit-loss') return [['Total income', this.amount(this.result?.totalIncome)], ['Total expenses', this.amount(this.result?.totalExpenses)], ['Net profit / loss', this.amount(this.result?.netProfitLoss)]]; if (this.kind === 'balance-sheet') return [['Total assets', this.amount(this.result?.totalAssets)], ['Total liabilities', this.amount(this.result?.totalLiabilities)], ['Total equity', this.amount(this.result?.totalEquity)], ['Difference', this.amount(this.result?.difference)]]; return []; }
    private download(data: any): void { const accounts = this.kind === 'trial-balance' ? data.accounts || [] : this.kind === 'profit-loss' ? [...(data.income || []), ...(data.expenses || [])] : this.kind === 'balance-sheet' ? [...(data.assets || []), ...(data.liabilities || []), ...(data.equity || [])] : []; const dashboardRows = this.kind === 'dashboard' ? [['Total income', this.amount(data.totalIncome)], ['Total expenses', this.amount(data.totalExpenses)], ['Net profit / loss', this.amount(data.netProfitLoss)], ['Receivables', this.amount(data.totalReceivables)], ['Payables', this.amount(data.totalPayables)], ['Bank and cash', this.amount(data.bankAndCashBalance)]] : []; downloadXlsx({ title: this.titles[this.kind], reportingDate: `${this.request.FromDate} – ${this.request.ToDate}`, filters: `Currency: ${this.request.CurrencyCode}; organisation: ${this.request.OrganisationId || 'all'}`, summary: this.summary(), headers: this.kind === 'dashboard' ? ['Metric', 'Amount'] : ['Account group', 'Account code', 'Account name', 'Type', 'Opening debit', 'Opening credit', 'Period debit', 'Period credit', 'Closing debit', 'Closing credit'], rows: this.kind === 'dashboard' ? dashboardRows : accounts.map((x: any) => [x.accountGroup || '', x.accountCode || '', x.accountName || '', x.accountType || '', this.amount(x.openingDebit), this.amount(x.openingCredit), this.amount(x.periodDebit), this.amount(x.periodCredit), this.amount(x.closingDebit), this.amount(x.closingCredit)]), fileName: `${this.kind}-${this.request.ToDate}.xlsx`, sheetName: this.titles[this.kind] }); }
    private chart(months: any[]): any { return { labels: months.map(x => x.month), datasets: [{ label: 'Income', data: months.map(x => this.amount(x.income)), backgroundColor: '#22c55e' }, { label: 'Expenses', data: months.map(x => this.amount(x.expenses)), backgroundColor: '#ef4444' }] }; }
    private ageingChart(rows: any[]): any { return { labels: rows.map(x => x.bucket), datasets: [{ label: 'Outstanding', data: rows.map(x => this.amount(x.amount)), backgroundColor: '#f59e0b' }] }; }
    private normalizeResult(value: any): any {
        if (Array.isArray(value)) return value.map(item => this.normalizeResult(item));
        if (!value || typeof value !== 'object') return value;
        return Object.entries(value).reduce((normalized: any, [key, item]) => {
            normalized[key.charAt(0).toLowerCase() + key.slice(1)] = this.normalizeResult(item);
            return normalized;
        }, {});
    }
    private today(): string { return new Date().toISOString().slice(0, 10); }
    private yearStart(): string { const now = new Date(); return `${now.getFullYear()}-01-01`; }
}
