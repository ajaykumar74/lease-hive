import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, finalize, forkJoin, of, Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { OrganisationService } from '@/views/organisations/organisation/organisation.service';
import { OrganisationUnitService } from '@/views/organisations/organisationUnit/organisationUnit.service';
import { CurrencyDefaultService } from '@/shared/currency-default.service';
import { PermissionService } from '@/shared/security/permission.service';
import {
    CashFlowForecastDashboard, CashFlowForecastRequest, CashFlowMonthlyForecast, CashFlowService,
    CashFlowTransactionItem, CashFlowTransactionSearchResult
} from './cash-flow.service';

interface LookupOption { label: string; value: number; organisationId?: number; }

@Component({
    selector: 'app-cash-flow-dashboard',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, DatePipe, ButtonModule, ChartModule, DialogModule, InputNumberModule, InputTextModule, SelectModule, TableModule, TagModule],
    templateUrl: './cash-flow-dashboard.component.html',
    styleUrl: './cash-flow-dashboard.component.scss'
})
export class CashFlowDashboardComponent implements OnInit, OnDestroy {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(CashFlowService);
    private readonly organisations = inject(OrganisationService);
    private readonly organisationUnits = inject(OrganisationUnitService);
    private readonly currencyDefaults = inject(CurrencyDefaultService);
    private readonly permissions = inject(PermissionService);
    private readonly router = inject(Router);
    private readonly subscriptions = new Subscription();

    readonly periodOptions = [{ label: '3 months', value: 3 }, { label: '6 months', value: 6 }, { label: '12 months', value: 12 }];
    readonly directions = [{ label: 'All directions', value: null }, { label: 'Inflows', value: 'INFLOW' }, { label: 'Outflows', value: 'OUTFLOW' }];
    readonly confidenceOptions = [{ label: 'All confidence levels', value: null }, { label: 'Confirmed', value: 'CONFIRMED' }, { label: 'Scheduled', value: 'SCHEDULED' }, { label: 'Estimated', value: 'ESTIMATED' }];
    readonly form = this.fb.group({
        organisationId: this.fb.control<number | null>(null),
        organisationUnitId: this.fb.control<number | null>(null),
        currencyCode: this.fb.nonNullable.control(this.currencyDefaults.getDefaultCurrencyCode(), [Validators.required, Validators.maxLength(10)]),
        asOfDate: this.fb.nonNullable.control(this.localDate()),
        forecastMonths: this.fb.nonNullable.control<3 | 6 | 12>(6),
        openingCashBalance: this.fb.control<number | null>(null),
        minimumCashReserve: this.fb.control<number | null>(null)
    });
    readonly transactionFilters = this.fb.group({
        selectedMonth: this.fb.control<string | null>(null),
        directionCode: this.fb.control<string | null>(null),
        componentCode: this.fb.control<string | null>(null),
        confidenceCode: this.fb.control<string | null>(null),
        overdueOnly: this.fb.control(false)
    });

    organisationOptions: LookupOption[] = [];
    organisationUnitOptions: LookupOption[] = [];
    dashboard?: CashFlowForecastDashboard;
    loading = false;
    error = '';
    showTransactions = false;
    transactionLoading = false;
    transactionResult?: CashFlowTransactionSearchResult;
    transactionFirst = 0;
    transactionRows = 25;
    inflowChartData: any;
    balanceChartData: any;
    inflowCompositionData: any;
    outflowCompositionData: any;

    ngOnInit(): void {
        this.loadLookups();
        this.subscriptions.add(this.form.controls.organisationId.valueChanges.subscribe(() => {
            const selectedUnit = this.form.controls.organisationUnitId.value;
            if (selectedUnit && !this.filteredOrganisationUnitOptions.some(x => x.value === selectedUnit)) this.form.controls.organisationUnitId.setValue(null);
        }));
    }

    ngOnDestroy(): void { this.subscriptions.unsubscribe(); }

    get canViewTransactions(): boolean { return this.permissions.hasPermission('businessintelligence.cashflow.transactions.view'); }
    get filteredOrganisationUnitOptions(): LookupOption[] {
        const organisationId = this.form.controls.organisationId.value;
        return organisationId ? this.organisationUnitOptions.filter(item => item.organisationId === organisationId) : this.organisationUnitOptions;
    }
    get monthOptions(): Array<{ label: string; value: string }> {
        return [{ label: 'All forecast months', value: null as any }, ...(this.dashboard?.months || []).map(month => ({ label: this.monthLabel(month), value: this.monthKey(month) }))];
    }
    get componentOptions(): Array<{ label: string; value: string | null }> {
        const codes = new Set([...(this.dashboard?.inflowBreakdown || []), ...(this.dashboard?.outflowBreakdown || [])].map(item => item.componentCode));
        return [{ label: 'All components', value: null }, ...Array.from(codes).sort().map(value => ({ label: this.componentLabel(value), value }))];
    }
    get hasBalance(): boolean { return this.dashboard?.summary.openingCashBalance != null; }
    get summary() { return this.dashboard?.summary; }

    calculate(): void {
        if (this.form.invalid || this.loading) { this.form.markAllAsTouched(); return; }
        this.loading = true;
        this.error = '';
        this.service.forecast(this.forecastRequest()).pipe(finalize(() => this.loading = false)).subscribe({
            next: response => { this.dashboard = response.data; this.buildCharts(); },
            error: () => { this.dashboard = undefined; this.error = 'The cash flow forecast could not be calculated. Check your access and retry.'; }
        });
    }

    clear(): void {
        this.form.reset({ organisationId: null, organisationUnitId: null, currencyCode: this.currencyDefaults.getDefaultCurrencyCode(), asOfDate: this.localDate(), forecastMonths: 6, openingCashBalance: null, minimumCashReserve: null });
        this.dashboard = undefined;
        this.error = '';
    }

    openTransactions(month?: CashFlowMonthlyForecast, direction?: 'INFLOW' | 'OUTFLOW'): void {
        if (!this.canViewTransactions) return;
        this.transactionFilters.reset({ selectedMonth: month ? this.monthKey(month) : null, directionCode: direction || null, componentCode: null, confidenceCode: null, overdueOnly: false });
        this.transactionFirst = 0;
        this.showTransactions = true;
        this.loadTransactions();
    }

    loadTransactions(event?: { first?: number; rows?: number }): void {
        if (!this.dashboard || !this.canViewTransactions) return;
        this.transactionFirst = event?.first ?? this.transactionFirst;
        this.transactionRows = event?.rows ?? this.transactionRows;
        this.transactionLoading = true;
        this.service.searchTransactions({ ...this.forecastRequest(), ...this.transactionFilters.getRawValue(), skip: this.transactionFirst, take: this.transactionRows, sortBy: 'ExpectedPaymentDate', isDescending: false }).pipe(
            finalize(() => this.transactionLoading = false)
        ).subscribe({ next: response => this.transactionResult = response.data, error: () => this.transactionResult = undefined });
    }

    openSource(item: CashFlowTransactionItem): void {
        const target = this.sourceTarget(item);
        if (target) this.router.navigate([...target.route, target.id]);
    }

    sourceCanBeOpened(item: CashFlowTransactionItem): boolean { return !!this.sourceTarget(item); }
    money(value?: number | null): string {
        if (value == null) return 'Not Available';
        try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: this.form.controls.currencyCode.value || 'INR', maximumFractionDigits: 2 }).format(value); }
        catch { return `${this.form.controls.currencyCode.value} ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
    }
    monthLabel(month: CashFlowMonthlyForecast): string { return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(new Date(month.periodStartDate)); }
    monthKey(month: CashFlowMonthlyForecast): string { return `${month.year}-${String(month.month).padStart(2, '0')}-01`; }
    componentLabel(value?: string | null): string { return String(value || 'Not available').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase()); }
    party(item: CashFlowTransactionItem): string { return item.customerId ? `Customer #${item.customerId}` : item.supplierId ? `Supplier #${item.supplierId}` : '—'; }
    severity(code?: string): 'success' | 'warn' | 'danger' | 'info' { return code === 'COMPLETE' || code === 'CONFIRMED' ? 'success' : code === 'ESTIMATED' || code === 'PARTIAL' ? 'warn' : code === 'NOT_AVAILABLE' ? 'info' : 'danger'; }

    private forecastRequest(): CashFlowForecastRequest {
        const raw = this.form.getRawValue();
        return {
            organisationId: raw.organisationId || null,
            organisationUnitId: raw.organisationUnitId || null,
            currencyCode: raw.currencyCode.trim().toUpperCase(),
            asOfDate: raw.asOfDate,
            forecastMonths: raw.forecastMonths,
            // null is intentional: it means the caller made no opening-balance assumption; zero remains zero.
            openingCashBalance: this.toNumberOrNull(raw.openingCashBalance),
            minimumCashReserve: this.toNumberOrNull(raw.minimumCashReserve)
        };
    }

    private loadLookups(): void {
        this.subscriptions.add(forkJoin({
            organisations: this.organisations.GetAll(false).pipe(catchError(() => of([]))),
            units: this.organisationUnits.GetAll(false).pipe(catchError(() => of([])))
        }).subscribe(({ organisations, units }) => {
            this.organisationOptions = this.recordsOf(organisations).map(item => ({ label: item.TradeName || item.LegalName || item.OrganisationCode || `Organisation ${item.Id}`, value: Number(item.Id) })).filter(item => item.value > 0).sort((a, b) => a.label.localeCompare(b.label));
            this.organisationUnitOptions = this.recordsOf(units).map(item => ({ label: item.UnitName || item.UnitCode || `Unit ${item.Id}`, value: Number(item.Id), organisationId: Number(item.OrganisationId) })).filter(item => item.value > 0).sort((a, b) => a.label.localeCompare(b.label));
        }));
    }

    private buildCharts(): void {
        const months = this.dashboard?.months || [];
        const labels = months.map(month => this.monthLabel(month));
        this.inflowChartData = { labels, datasets: [
            { label: 'Expected inflows', data: months.map(month => month.expectedInflows), backgroundColor: '#22c55e' },
            { label: 'Expected outflows', data: months.map(month => month.expectedOutflows), backgroundColor: '#f97316' }
        ] };
        this.balanceChartData = { labels, datasets: [
            { label: 'Closing cash balance', data: months.map(month => month.closingCashBalance), borderColor: '#2563eb', backgroundColor: '#2563eb', pointBackgroundColor: months.map(month => (month.closingCashBalance ?? 0) < 0 ? '#dc2626' : '#2563eb'), tension: .25 },
            ...(this.summary?.minimumCashReserve != null ? [{ label: 'Minimum cash reserve', data: months.map(() => this.summary?.minimumCashReserve), borderColor: '#f59e0b', borderDash: [6, 4], pointRadius: 0 }] : []),
            { label: 'Zero threshold', data: months.map(() => 0), borderColor: '#dc2626', borderDash: [3, 3], pointRadius: 0 }
        ] };
        this.inflowCompositionData = this.composition(this.dashboard?.inflowBreakdown || [], '#22c55e');
        this.outflowCompositionData = this.composition(this.dashboard?.outflowBreakdown || [], '#f97316');
    }

    private composition(items: Array<{ componentCode: string; amount: number }>, color: string): any {
        return { labels: items.map(item => this.componentLabel(item.componentCode)), datasets: [{ data: items.map(item => item.amount), backgroundColor: items.map((_, index) => index ? `${color}${Math.max(45, 90 - index * 12).toString(16)}` : color) }] };
    }

    private sourceTarget(item: CashFlowTransactionItem): { route: string[]; id: string } | null {
        const type = item.sourceEntityType.replace(/[^a-z0-9]/gi, '').toLowerCase();
        const sources: Record<string, { permission: string; route: string[] }> = {
            receivable: { permission: 'finance.customerinvoice.view', route: ['/billing-finance/receivables/view'] },
            leasepaymentscheduleline: { permission: 'contract.leasepaymentschedule.view', route: ['/contracts/payment-schedules/lines/view'] }
        };
        const source = sources[type];
        return source && this.permissions.hasPermission(source.permission) ? { route: source.route, id: item.sourceEntityId } : null;
    }

    private recordsOf(response: any): any[] { const value = response?.data?.Records ?? response?.Data?.Records ?? response?.Records ?? response?.data ?? response; return Array.isArray(value) ? value : []; }
    private toNumberOrNull(value: unknown): number | null { return value === null || value === undefined || value === '' ? null : Number(value); }
    private localDate(): string { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; }
}
