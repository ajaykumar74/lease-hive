import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { CurrencyDefaultService } from '@/shared/currency-default.service';
import { CashFlowForecastRequest, CashFlowReconciliationReport, CashFlowService } from './cash-flow.service';

@Component({
    selector: 'app-cash-flow-reconciliation',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, DatePipe, ButtonModule, InputNumberModule, InputTextModule, SelectModule, TableModule, TagModule],
    template: `
      <section class="pt-3" [formGroup]="form">
        <p class="mb-3 text-color-secondary">Read-only comparison of eligible source obligations and the current forecast. It does not amend financial transactions.</p>
        <form class="flex flex-wrap gap-2 align-items-end" (ngSubmit)="load()">
          <label class="flex flex-column gap-1"><span>Organisation ID</span><p-inputNumber formControlName="organisationId" [useGrouping]="false" placeholder="All permitted" /></label>
          <label class="flex flex-column gap-1"><span>Branch ID</span><p-inputNumber formControlName="organisationUnitId" [useGrouping]="false" placeholder="All permitted" /></label>
          <label class="flex flex-column gap-1"><span>Currency</span><input pInputText formControlName="currencyCode" maxlength="10" /></label>
          <label class="flex flex-column gap-1"><span>Forecast start</span><input pInputText type="date" formControlName="asOfDate" /></label>
          <label class="flex flex-column gap-1"><span>Period</span><p-select [options]="periods" formControlName="forecastMonths" optionLabel="label" optionValue="value" /></label>
          <label class="flex flex-column gap-1"><span>Opening balance</span><p-inputNumber formControlName="openingCashBalance" mode="decimal" [minFractionDigits]="2" [maxFractionDigits]="2" placeholder="Not supplied" /></label>
          <label class="flex flex-column gap-1"><span>Minimum reserve</span><p-inputNumber formControlName="minimumCashReserve" mode="decimal" [minFractionDigits]="2" [maxFractionDigits]="2" /></label>
          <button pButton type="submit" label="Reconcile cash flow" icon="pi pi-sync" [loading]="loading"></button>
        </form>
        <p *ngIf="error" class="text-red-500 mt-3">{{error}}</p>
        <ng-container *ngIf="report as result">
          <div class="flex flex-wrap gap-2 my-3">
            <p-tag value="Matched: {{count('MATCHED')}}" severity="success"></p-tag>
            <p-tag value="Differences: {{count('DIFFERENCE')}}" severity="danger"></p-tag>
            <p-tag value="Partial: {{count('PARTIAL')}}" severity="warn"></p-tag>
            <p-tag value="Unavailable: {{count('NOT_AVAILABLE')}}" severity="info"></p-tag>
            <span class="text-color-secondary align-self-center">Calculated {{result.calculatedDateTime | date:'medium'}}</span>
            <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-external-link" label="Open source drill-down" (click)="openDrillDown()"></button>
          </div>
          <p-table [value]="result.components" [loading]="loading" responsiveLayout="scroll">
            <ng-template pTemplate="header"><tr><th>Component</th><th>Source amount</th><th>Forecast amount</th><th>Excluded amount</th><th>Difference</th><th>Status</th><th>Diagnostic</th></tr></ng-template>
            <ng-template pTemplate="body" let-item><tr><td>{{label(item.componentCode)}}</td><td>{{money(item.sourceAmount)}}</td><td>{{money(item.forecastAmount)}}</td><td>{{money(item.excludedAmount)}}</td><td [class.text-red-500]="item.differenceAmount !== 0">{{money(item.differenceAmount)}}</td><td><p-tag [value]="item.reconciliationStatus" [severity]="severity(item.reconciliationStatus)"></p-tag></td><td>{{item.diagnosticMessage}}</td></tr></ng-template>
          </p-table>
          <section *ngIf="result.calculationWarnings.length || result.excludedSourceDiagnostics.length" class="mt-4 p-3 border-1 border-round surface-border">
            <h3 class="mt-0">Calculation warnings and source limitations</h3>
            <ul class="m-0 pl-3"><li *ngFor="let warning of result.calculationWarnings">{{warning}}</li><li *ngFor="let diagnostic of result.excludedSourceDiagnostics">{{diagnostic}}</li></ul>
          </section>
        </ng-container>
      </section>`
})
export class CashFlowReconciliationComponent implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly service = inject(CashFlowService);
    private readonly currency = inject(CurrencyDefaultService);
    private readonly router = inject(Router);
    readonly periods = [{ label: '3 months', value: 3 }, { label: '6 months', value: 6 }, { label: '12 months', value: 12 }];
    readonly form = this.fb.nonNullable.group({
        organisationId: null as number | null,
        organisationUnitId: null as number | null,
        currencyCode: ['', [Validators.required, Validators.maxLength(10)]],
        asOfDate: ['', Validators.required],
        forecastMonths: 6,
        openingCashBalance: null as number | null,
        minimumCashReserve: null as number | null
    });
    report?: CashFlowReconciliationReport;
    loading = false;
    error = '';

    ngOnInit(): void {
        this.form.patchValue({ currencyCode: this.currency.getDefaultCurrencyCode(), asOfDate: this.localDate() });
        this.load();
    }

    load(): void {
        if (this.form.invalid || this.loading) { this.form.markAllAsTouched(); return; }
        this.loading = true;
        this.error = '';
        const value = this.form.getRawValue();
        const request: CashFlowForecastRequest = { ...value, forecastMonths: value.forecastMonths as 3 | 6 | 12, currencyCode: value.currencyCode.trim().toUpperCase() };
        this.service.reconciliation(request).pipe(finalize(() => this.loading = false)).subscribe({
            next: response => this.report = response.data,
            error: () => { this.report = undefined; this.error = 'The cash flow reconciliation could not be calculated. Check your permissions and filters.'; }
        });
    }

    count(status: string): number { return this.report?.components.filter(item => item.reconciliationStatus === status).length ?? 0; }
    openDrillDown(): void { this.router.navigate(['/business/business-intelligence/cash-flow']); }
    label(value: string): string { return value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, character => character.toUpperCase()); }
    money(value: number): string { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: this.form.controls.currencyCode.value || 'INR', maximumFractionDigits: 2 }).format(value); } catch { return `${value.toFixed(2)} ${this.form.controls.currencyCode.value}`; } }
    severity(status: string): 'success' | 'warn' | 'danger' | 'info' { return status === 'MATCHED' ? 'success' : status === 'PARTIAL' ? 'warn' : status === 'DIFFERENCE' ? 'danger' : 'info'; }
    private localDate(): string { const today = new Date(); return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`; }
}
