import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { IPaymentReceipt } from './paymentReceipt';
import { ICacheData } from '@/shared/ICacheData';
import { BaseCrudService } from '@/shared/baseCrudService';
import { ListPageState } from '@/shared/list-page.models';

@Injectable({
  providedIn: 'root'
})
export class PaymentReceiptService extends BaseCrudService<any> {

  protected baseUrl: string;
  public CacheData: ICacheData;

  constructor(protected override http: HttpClient, protected override baseService: BaseService) {
    super(http, baseService);
    this.baseUrl = this.baseService.C_APP_URL + '/PaymentReceipts';
    this.CacheData = {} as ICacheData;
    this.baseService.isTokenUpdated().subscribe(token => {
      this.CacheData = {} as ICacheData;
    });
  }

  setCache<TFilters>(result: any, permission: any, state: ListPageState<TFilters>, requestSignature: string): void {
    this.CacheData.Data = result.Records;
    this.CacheData.TotalRecords = result.TotalRecords;
    this.CacheData.permission = permission;
    this.CacheData.IsLoaded = true;
    this.CacheData.CurrentPage = state.pagination.page;
    this.CacheData.pgEvent = state.pagination;
    this.CacheData.stateData = state;
    this.CacheData.SearchParams = requestSignature;
  }

  invalidateListCache(): void {
    this.CacheData = { stateData: this.CacheData.stateData } as ICacheData;
  }
 
 search(  searchParam: any): Observable<any> {
    const url = `${this.baseUrl}/search`;
    return this.http.post<any>(url, searchParam, { headers: this.headers })
      .pipe(
        tap(data => this.baseService.onTapData(data)),
        catchError(this.baseService.handleError)
      );
  }

  GetAll(IsDeleted: Boolean): Observable<any> {
    return this.getAll();
  }

  confirm(id: number): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${id}/confirm`, {}, { headers: this.headers }).pipe(catchError(this.baseService.handleError)); }

  getAllocationWorkspace(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}/allocation-workspace`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  allocate(id: number, request: { IdempotencyKey: string; Allocations: { ReceivableId: number; Amount: number }[] }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${id}/allocations`, request, { headers: this.headers })
      .pipe(catchError(this.baseService.handleError));
  }
  getAccountingEntries(id: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${id}/accounting-entries`, { headers: this.headers }).pipe(catchError(this.baseService.handleError)); }
}







