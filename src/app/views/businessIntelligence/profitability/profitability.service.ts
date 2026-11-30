import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

export interface ProfitabilitySnapshot {
    assetId?: number;
    leaseContractId?: number;
    assetType?: string;
    assetMake?: string;
    assetModel?: string;
    currencyCode: string;
    netAcquisitionCost?: number;
    originalExpectedProfit?: number;
    currentExpectedProfit?: number;
    currentProfitMarginPercentage?: number;
    profitVarianceAmount?: number;
    originalExpectedRevenue?: number;
    originalExpectedCost?: number;
    currentExpectedRevenue?: number;
    currentExpectedCost?: number;
    rentalRevenue?: number;
    serviceRevenue?: number;
    chargeRevenue?: number;
    expectedResidualValue?: number;
    fundingCost?: number;
    maintenanceCost?: number;
    insuranceCost?: number;
    otherDirectCost?: number;
    invoicedRevenue?: number;
    collections?: number;
    outstandingAmount?: number;
    overdueAmount?: number;
    collectionEfficiencyPercentage?: number;
    dataCompletenessCode: string;
    calculationWarnings: string[];
    calculatedDateTime: string;
}

export interface ContractProfitabilityItem extends ProfitabilitySnapshot {
    leaseContractId: number;
    contractNo: string;
    customerPartyId: number;
    leaseContractStatusId: number;
    assetCount: number;
    profitableAssetCount: number;
    lossMakingAssetCount: number;
    incompleteAssetCount: number;
    unallocatedCost?: number;
}

export interface ExecutiveSummary {
    currencyCode: string; fromDate: string; toDate: string;
    portfolio: { totalCapitalDeployed?: number; activeAssets: number; activeContracts: number; activeCustomers: number };
    profitability: { originalExpectedLifetimeProfit?: number; currentExpectedLifetimeProfit?: number; expectedProfitMarginPercentage?: number; profitVariance?: number; lossMakingContracts: number; lossMakingAssets: number; containsProvisionalResults: boolean };
    revenue: { invoicedRevenue: number; totalCollections: number; outstandingReceivables: number; overdueReceivables: number; collectionEfficiencyPercentage?: number };
    dataQuality: { assetsWithCompleteProfitability: number; assetsWithIncompleteProfitability: number; contractsWithIncompleteProfitability: number; unallocatedCosts?: number; lastSuccessfulRefresh?: string };
    monthlyBillingAndCollections: Array<{ month: string; invoicedRevenue: number; collections: number }>;
    profitByCategory: Array<{ assetCategory: string; originalExpectedProfit?: number; currentExpectedProfit?: number }>;
    capitalByCategory: Array<{ assetCategory: string; capitalDeployed?: number }>;
    receivablesAgeing: Array<{ bucket: string; amount: number }>;
    lowestPerformingContracts: Array<{ leaseContractId: number; contractNo: string; customer: string; originalExpectedProfit?: number; currentExpectedProfit?: number; profitVariance?: number; dataCompletenessCode: string }>;
    lossMakingAssets: Array<{ assetId: number; assetNo: string; assetName: string; customer: string; currentExpectedProfit?: number; profitMarginPercentage?: number; dataCompletenessCode: string }>;
}

export interface CustomerProfitabilityItem {
    customerId: number; customerName: string; activeContracts: number; activeAssets: number;
    netCapitalDeployed?: number; originalExpectedProfit?: number; currentExpectedProfit?: number; profitVariance?: number; profitMarginPercentage?: number;
    invoicedRevenue?: number; collections?: number; outstandingAmount?: number; dataCompletenessCode: string;
}
export interface CustomerProfitabilityDetail extends CustomerProfitabilityItem {
    contracts: Array<{ leaseContractId: number; contractNo: string; originalExpectedProfit?: number; currentExpectedProfit?: number; profitVariance?: number; profitMarginPercentage?: number; dataCompletenessCode: string }>;
    assetCategories: Array<{ assetCategoryId: number; assetCategory: string; assetCount: number; capitalDeployed?: number; originalExpectedProfit?: number; currentExpectedProfit?: number }>;
    receivablesAgeing: Array<{ bucket: string; amount: number }>;
    calculationWarnings: string[];
}
export interface CategoryProfitabilityItem {
    assetCategoryId: number; assetCategory: string; totalAssets: number; activeAssets: number; capitalDeployed?: number; originalExpectedProfit?: number; currentExpectedProfit?: number; profitVariance?: number; profitMarginPercentage?: number; profitableAssets: number; lossMakingAssets: number; incompleteRecords: number; attributedInvoicedRevenue?: number; unattributedContractFinancialAmount?: number;
}
export interface CategoryProfitabilityDetail extends CategoryProfitabilityItem {
    assets: Array<{ assetId: number; assetNo: string; assetName: string; netAcquisitionCost?: number; originalExpectedProfit?: number; currentExpectedProfit?: number; profitMarginPercentage?: number; dataCompletenessCode: string }>;
    calculationWarnings: string[];
}
export interface FinancialReconciliationReport { currencyCode: string; fromDate: string; toDate: string; checks: Array<{ financialComponent: string; sourceAmount?: number; profitabilityAmount?: number; difference?: number; unallocatedAmount?: number; currencyCode: string; reconciliationStatus: string; diagnosticMessage: string }>; }

function camelCaseKeys<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map(camelCaseKeys) as T;
    }

    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key.charAt(0).toLowerCase() + key.slice(1), camelCaseKeys(item)])) as T;
    }

    return value;
}

@Injectable({ providedIn: 'root' })
export class ProfitabilityService {
    private readonly baseUrl: string;
    constructor(private readonly http: HttpClient, base: BaseService) { this.baseUrl = `${base.C_APP_URL}/business-intelligence`; }
    asset(assetId: number): Observable<{ data: ProfitabilitySnapshot }> { return this.http.get<{ data: ProfitabilitySnapshot }>(`${this.baseUrl}/assets/${assetId}/profitability`).pipe(map(camelCaseKeys)); }
    contract(contractId: number): Observable<{ data: ProfitabilitySnapshot }> { return this.http.get<{ data: ProfitabilitySnapshot }>(`${this.baseUrl}/contracts/${contractId}/profitability`).pipe(map(camelCaseKeys)); }
    searchAssets(request: unknown): Observable<{ data: { records: ProfitabilitySnapshot[]; totalRecords: number } }> { return this.http.post<{ data: { records: ProfitabilitySnapshot[]; totalRecords: number } }>(`${this.baseUrl}/assets/search`, request).pipe(map(camelCaseKeys)); }
    searchContracts(request: unknown): Observable<{ data: { records: ContractProfitabilityItem[]; totalRecords: number } }> { return this.http.post<{ data: { records: ContractProfitabilityItem[]; totalRecords: number } }>(`${this.baseUrl}/contracts/search`, request).pipe(map(camelCaseKeys)); }
    searchContractAssets(contractId: number, request: unknown): Observable<{ data: { records: ProfitabilitySnapshot[]; totalRecords: number } }> { return this.http.post<{ data: { records: ProfitabilitySnapshot[]; totalRecords: number } }>(`${this.baseUrl}/contracts/${contractId}/assets/search`, request).pipe(map(camelCaseKeys)); }
    executiveSummary(request: unknown): Observable<{ data: ExecutiveSummary }> {
        return this.http.post<{ data: ExecutiveSummary }>(`${this.baseUrl}/executive-summary`, request).pipe(map(camelCaseKeys));
    }
    searchCustomers(request: unknown): Observable<{ data: { records: CustomerProfitabilityItem[]; totalRecords: number } }> { return this.http.post<{ data: { records: CustomerProfitabilityItem[]; totalRecords: number } }>(`${this.baseUrl}/customers/search`, request).pipe(map(camelCaseKeys)); }
    customer(customerId: number, request: Record<string, unknown>): Observable<{ data: CustomerProfitabilityDetail }> { return this.http.get<{ data: CustomerProfitabilityDetail }>(`${this.baseUrl}/customers/${customerId}/profitability`, { params: request as any }).pipe(map(camelCaseKeys)); }
    searchCategories(request: unknown): Observable<{ data: { records: CategoryProfitabilityItem[]; totalRecords: number } }> { return this.http.post<{ data: { records: CategoryProfitabilityItem[]; totalRecords: number } }>(`${this.baseUrl}/categories/search`, request).pipe(map(camelCaseKeys)); }
    category(categoryId: number, request: Record<string, unknown>): Observable<{ data: CategoryProfitabilityDetail }> { return this.http.get<{ data: CategoryProfitabilityDetail }>(`${this.baseUrl}/categories/${categoryId}/profitability`, { params: request as any }).pipe(map(camelCaseKeys)); }
    reconciliation(request: unknown): Observable<{ data: FinancialReconciliationReport }> { return this.http.post<{ data: FinancialReconciliationReport }>(`${this.baseUrl}/reconciliation`, request).pipe(map(camelCaseKeys)); }
    refreshTenant(): Observable<unknown> { return this.http.post(`${this.baseUrl}/refresh`, {}); }
    refreshAsset(assetId: number): Observable<unknown> { return this.http.post(`${this.baseUrl}/assets/${assetId}/refresh`, {}); }
    refreshContract(contractId: number): Observable<unknown> { return this.http.post(`${this.baseUrl}/contracts/${contractId}/refresh`, {}); }
}
