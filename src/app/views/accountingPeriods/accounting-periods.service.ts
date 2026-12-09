import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class AccountingPeriodsService {
    private readonly url: string;
    constructor(private http: HttpClient, private base: BaseService) { this.url = `${base.C_APP_URL}/accounting-periods`; }
    get(financialYearId?: number, organisationId?: number) { const query = new URLSearchParams(); if (financialYearId) query.set('financialYearId', String(financialYearId)); if (organisationId) query.set('organisationId', String(organisationId)); const suffix = query.size ? `?${query}` : ''; return this.http.get<any>(`${this.url}${suffix}`, { headers: this.base.getHeaders() }); }
    saveFinancialYear(value: any) { return value.Id ? this.http.put<any>(`${this.url}/financial-years/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/financial-years`, value, { headers: this.base.getHeaders() }); }
    changePeriodStatus(value: any, status: string) { return this.http.put<any>(`${this.url}/periods/${value.Id}/status`, { status, rowVersion: value.RowVersionStr }, { headers: this.base.getHeaders() }); }
    saveAccountBalance(value: any) { return value.Id ? this.http.put<any>(`${this.url}/account-opening-balances/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/account-opening-balances`, value, { headers: this.base.getHeaders() }); }
    savePartyBalance(value: any) { const payload = { ...value, ReferenceDate: value.ReferenceDate || null }; return value.Id ? this.http.put<any>(`${this.url}/party-opening-balances/${value.Id}`, payload, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/party-opening-balances`, payload, { headers: this.base.getHeaders() }); }
    confirm(financialYearId: number, organisationId: number, currencyCode: string) { return this.http.post<any>(`${this.url}/opening-balances/confirm`, { financialYearId, organisationId, currencyCode }, { headers: this.base.getHeaders() }); }
}
