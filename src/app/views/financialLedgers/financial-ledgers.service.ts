import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class FinancialLedgersService {
    private readonly baseUrl: string;
    constructor(private readonly http: HttpClient, private readonly baseService: BaseService) {
        this.baseUrl = `${this.baseService.C_APP_URL}/accounting/ledgers`;
    }

    get(type: string, request: any): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/${type}`, { params: this.params(request), headers: this.baseService.getHeaders() })
            .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
    }

    export(type: string, request: any): Observable<Blob> {
        return this.http.get(`${this.baseUrl}/${type}/export`, { params: this.params(request), headers: this.baseService.getHeaders(), responseType: 'blob' })
            .pipe(catchError(this.baseService.handleError));
    }

    outstanding(request: any): Observable<any> {
        return this.http.get<any>(`${this.baseService.C_APP_URL}/accounting/outstanding-statements`, { params: this.params(request), headers: this.baseService.getHeaders() })
            .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
    }

    private params(request: any): HttpParams {
        return Object.entries(request || {}).reduce((params, [key, value]) => value === null || value === undefined || value === '' ? params : params.set(key, String(value)), new HttpParams());
    }
}
