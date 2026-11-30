import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

export interface CashFlowForecastRequest {
    organisationId?: number | null;
    organisationUnitId?: number | null;
    currencyCode: string;
    asOfDate: string;
    forecastMonths: 3 | 6 | 12;
    openingCashBalance?: number | null;
    minimumCashReserve?: number | null;
}

export interface CashFlowComponentAmount { componentCode: string; amount: number; }

export interface CashFlowMonthlyForecast {
    year: number; month: number; periodStartDate: string; periodEndDate: string;
    openingCashBalance?: number | null; expectedInflows: number; expectedOutflows: number;
    netCashFlow: number; closingCashBalance?: number | null; fundingGap?: number | null;
    reserveShortfall?: number | null; hasCashShortage?: boolean | null;
    confirmedInflows: number; scheduledInflows: number; estimatedInflows: number;
    confirmedOutflows: number; scheduledOutflows: number; estimatedOutflows: number;
    inflowBreakdown: CashFlowComponentAmount[]; outflowBreakdown: CashFlowComponentAmount[];
}

export interface CashFlowForecastSummary {
    openingCashBalance?: number | null; totalExpectedInflows: number; totalExpectedOutflows: number;
    netCashFlow: number; projectedClosingCashBalance?: number | null;
    minimumProjectedCashBalance?: number | null; peakFundingGap?: number | null;
    additionalFundingRequired?: number | null; minimumCashReserve?: number | null;
    firstCashShortageDate?: string | null; monthsWithCashShortage?: number | null;
    totalOverdueReceivables: number; totalOverduePayables: number;
    confirmedInflowAmount: number; scheduledInflowAmount: number; estimatedInflowAmount: number;
    confirmedOutflowAmount: number; scheduledOutflowAmount: number; estimatedOutflowAmount: number;
    dataCompletenessCode: string; calculationWarnings: string[]; calculatedDateTime: string;
}

export interface CashFlowForecastDashboard {
    summary: CashFlowForecastSummary; months: CashFlowMonthlyForecast[];
    inflowBreakdown: CashFlowComponentAmount[]; outflowBreakdown: CashFlowComponentAmount[];
    excludedSourceDiagnostics: string[]; calculatedDateTime: string;
}

export interface CashFlowComponentReconciliation {
    componentCode: string; sourceAmount: number; forecastAmount: number; excludedAmount: number;
    differenceAmount: number; currencyCode: string; reconciliationStatus: string; diagnosticMessage: string;
}

export interface CashFlowReconciliationReport {
    components: CashFlowComponentReconciliation[]; calculationWarnings: string[];
    excludedSourceDiagnostics: string[]; calculatedDateTime: string;
}

export interface CashFlowTransactionSearchRequest extends CashFlowForecastRequest {
    selectedMonth?: string | null; directionCode?: string | null; componentCode?: string | null;
    confidenceCode?: string | null; customerId?: number | null; supplierId?: number | null;
    overdueOnly?: boolean | null; skip: number; take: number; sortBy?: string; isDescending?: boolean;
}

export interface CashFlowTransactionItem {
    expectedPaymentDate: string; originalDueDate?: string | null; directionCode: string; componentCode: string;
    description?: string | null; customerId?: number | null; supplierId?: number | null; amount: number;
    currencyCode: string; confidenceCode: string; isOverdue: boolean; sourceEntityType: string;
    sourceEntityId: string; sourceLineId?: string | null; calculationWarnings: string[];
}

export interface CashFlowTransactionSearchResult {
    records: CashFlowTransactionItem[]; totalRecords: number; dataCompletenessCode: string;
    calculationWarnings: string[]; excludedSourceDiagnostics: string[]; calculatedDateTime: string;
}

function camelCaseKeys<T>(value: T): T {
    if (Array.isArray(value)) return value.map(camelCaseKeys) as T;
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key.charAt(0).toLowerCase() + key.slice(1), camelCaseKeys(item)])) as T;
    }
    return value;
}

@Injectable({ providedIn: 'root' })
export class CashFlowService {
    private readonly baseUrl: string;

    constructor(private readonly http: HttpClient, base: BaseService) {
        this.baseUrl = `${base.C_APP_URL}/business-intelligence/cash-flow`;
    }

    forecast(request: CashFlowForecastRequest): Observable<{ data: CashFlowForecastDashboard }> {
        return this.http.post<{ data: CashFlowForecastDashboard }>(`${this.baseUrl}/forecast`, request).pipe(map(camelCaseKeys));
    }

    reconciliation(request: CashFlowForecastRequest): Observable<{ data: CashFlowReconciliationReport }> {
        return this.http.post<{ data: CashFlowReconciliationReport }>(`${this.baseUrl}/reconciliation`, request).pipe(map(camelCaseKeys));
    }

    searchTransactions(request: CashFlowTransactionSearchRequest): Observable<{ data: CashFlowTransactionSearchResult }> {
        return this.http.post<{ data: CashFlowTransactionSearchResult }>(`${this.baseUrl}/transactions/search`, request).pipe(map(camelCaseKeys));
    }
}
