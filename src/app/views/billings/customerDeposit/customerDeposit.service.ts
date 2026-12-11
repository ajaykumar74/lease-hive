import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { ICustomerDeposit } from './customerDeposit';
import { ICacheData } from '@/shared/ICacheData';
import { BaseCrudService } from '@/shared/baseCrudService';

@Injectable({
    providedIn: 'root'
})
export class CustomerDepositService extends BaseCrudService<any> {
    protected baseUrl: string;
    public CacheData: ICacheData;

    constructor(
        protected override http: HttpClient,
        protected override baseService: BaseService
    ) {
        super(http, baseService);
        this.baseUrl = this.baseService.C_APP_URL + '/CustomerDeposits';
        this.CacheData = {} as ICacheData;
        this.baseService.isTokenUpdated().subscribe((token) => {
            this.CacheData = {} as ICacheData;
        });
    }

    setCache(result: any, permission: any, objsearch: any, curPage: number): void {
        this.CacheData.Data = result.Records;
        this.CacheData.TotalRecords = result.TotalRecords;
        this.CacheData.permission = permission;
        this.CacheData.IsLoaded = result.TotalRecords > 0;
        this.CacheData.CurrentPage = curPage;
        this.CacheData.objSearch = objsearch;
    }

    search(searchParam: any): Observable<any> {
        const url = `${this.baseUrl}/search`;
        return this.http.post<any>(url, searchParam, { headers: this.headers }).pipe(
            tap((data) => this.baseService.onTapData(data)),
            catchError(this.baseService.handleError)
        );
    }

    GetAll(IsDeleted: Boolean): Observable<any> {
        return this.getAll();
    }

    getAccountingBalance(customerPartyId: number, leaseContractId: number, currencyCode: string): Observable<any> {
        return this.http.get<any>(`${this.baseService.C_APP_URL}/accounting/security-deposits/balance`, { params: { customerPartyId, leaseContractId, currencyCode }, headers: this.headers }).pipe(catchError(this.baseService.handleError));
    }

    getAccountingHistory(customerPartyId: number, leaseContractId: number): Observable<any> {
        return this.http.get<any>(`${this.baseService.C_APP_URL}/accounting/security-deposits/history`, { params: { customerPartyId, leaseContractId }, headers: this.headers }).pipe(catchError(this.baseService.handleError));
    }

    postAccountingTransaction(type: 'collections' | 'refunds' | 'adjustments', request: any): Observable<any> {
        return this.http.post<any>(`${this.baseService.C_APP_URL}/accounting/security-deposits/${type}`, request, { headers: this.headers }).pipe(catchError(this.baseService.handleError));
    }
}
