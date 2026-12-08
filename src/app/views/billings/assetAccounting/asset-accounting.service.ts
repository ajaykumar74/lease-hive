import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

export interface AssetAccountingEvent { id: number; eventType: string; transactionDate: string; capitalisedCost: number; depreciationAmount: number; principalAmount: number; interestAmount: number; chargeAmount: number; proceedsAmount: number; outputTaxAmount: number; postingStatus: string; journalId?: number; sourceReference?: string; }
export interface AssetAccountingSnapshot { assetId: number; capitalisedCost: number; accumulatedDepreciation: number; netBookValue: number; fundingOutstanding: number; disposalGainLoss: number; isDerecognised: boolean; entries: AssetAccountingEvent[]; }

@Injectable({ providedIn: 'root' })
export class AssetAccountingService {
    private readonly url: string;
    constructor(private http: HttpClient, private base: BaseService) { this.url = `${base.C_APP_URL}/accounting/assets`; }
    get(assetId: number): Observable<AssetAccountingSnapshot> { return this.http.get<any>(`${this.url}/${assetId}`, { headers: this.base.getHeaders() }).pipe(map(x => this.normalise<AssetAccountingSnapshot>(x.data)), catchError(this.base.handleError)); }
    post(action: string, request: Record<string, unknown>): Observable<AssetAccountingEvent> { return this.http.post<any>(`${this.url}/${action}`, request, { headers: this.base.getHeaders() }).pipe(map(x => this.normalise<AssetAccountingEvent>(x.data)), catchError(this.base.handleError)); }
    private normalise<T>(value: unknown): T { if (Array.isArray(value)) return value.map(x => this.normalise(x)) as T; if (!value || typeof value !== 'object') return value as T; return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key.charAt(0).toLowerCase() + key.slice(1), this.normalise(item)])) as T; }
}
