import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class FinancialReportsService {
    private readonly baseUrl: string;
    constructor(private readonly http: HttpClient, private readonly baseService: BaseService) { this.baseUrl = `${this.baseService.C_APP_URL}/accounting/reports`; }
    get(report: 'dashboard' | 'trial-balance' | 'profit-loss' | 'balance-sheet', filter: any): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/${report}`, { params: this.params(filter), headers: this.baseService.getHeaders() }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
    }
    export(report: 'dashboard' | 'trial-balance' | 'profit-loss' | 'balance-sheet', filter: any): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/${report}/export`, { params: this.params(filter), headers: this.baseService.getHeaders() }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
    }
    private params(filter: any): HttpParams { return Object.entries(filter || {}).reduce((params, [key, value]) => value === null || value === undefined || value === '' ? params : params.set(key, String(value)), new HttpParams()); }
}
