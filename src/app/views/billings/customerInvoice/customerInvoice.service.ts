import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { ICustomerInvoice } from './customerInvoice';
import { ICacheData } from '@/shared/ICacheData';
import { BaseCrudService } from '@/shared/baseCrudService';

export interface CustomerInvoiceLineAssetAllocation {
  CustomerInvoiceLineId: number;
  LeaseContractId: number;
  AssetId: number;
  AssetDescription?: string;
  AssetMakeName?: string;
  AssetModelName?: string;
  SerialNumber?: string;
  RegistrationNumber?: string;
  RentalAmount?: number;
  ServiceAmount?: number;
  ChargeAmount?: number;
  DiscountAmount?: number;
  TaxAmount?: number;
  TotalAmount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerInvoiceService extends BaseCrudService<any> {

  protected baseUrl: string;
  public CacheData: ICacheData;

  constructor(protected override http: HttpClient, protected override baseService: BaseService) {
    super(http, baseService);
    this.baseUrl = this.baseService.C_APP_URL + '/CustomerInvoices';
    this.CacheData = {} as ICacheData;
    this.baseService.isTokenUpdated().subscribe(token => {
      this.CacheData = {} as ICacheData;
    });
  }

  setCache(result: any, permission: any, objsearch: any, curPage: number): void {
    this.CacheData.Data = result.Records;
    this.CacheData.TotalRecords = result.TotalRecords;
    this.CacheData.permission = permission;
    this.CacheData.IsLoaded = (result.TotalRecords > 0);
    this.CacheData.CurrentPage = curPage;
    this.CacheData.objSearch = objsearch;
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

  getAssetAllocations(customerInvoiceId?: number): Observable<any> {
    const query = customerInvoiceId ? `?customerInvoiceId=${customerInvoiceId}` : '';
    return this.http.get<any>(`${this.baseService.C_APP_URL}/customer-invoice-documents/asset-allocations${query}`, { headers: this.headers })
      .pipe(catchError(this.baseService.handleError));
  }

  previewInvoicePdf(invoiceId: number): Observable<Blob> {
    return this.http.get(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/preview`, {
      headers: this.headers,
      responseType: 'blob'
    }).pipe(catchError(this.baseService.handleError));
  }

  downloadInvoicePdf(invoiceId: number): Observable<Blob> {
    return this.http.get(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/issued/download`, {
      headers: this.headers,
      responseType: 'blob'
    }).pipe(catchError(this.baseService.handleError));
  }

  issueInvoice(invoiceId: number): Observable<any> {
    return this.http.post<any>(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/issue`, {}, { headers: this.headers })
      .pipe(catchError(this.baseService.handleError));
  }

  resendInvoiceEmail(invoiceId: number): Observable<any> {
    return this.http.post<any>(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/resend-email`, {}, { headers: this.headers })
      .pipe(catchError(this.baseService.handleError));
  }

  getReceivable(invoiceId: number): Observable<any> {
    return this.http.get<any>(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/receivable`, { headers: this.headers })
      .pipe(catchError(this.baseService.handleError));
  }
  getAccountingEntries(invoiceId: number): Observable<any> {
    return this.http.get<any>(`${this.baseService.C_APP_URL}/customer-invoice-documents/${invoiceId}/accounting-entries`, { headers: this.headers }).pipe(catchError(this.baseService.handleError));
  }

  getTaxBreakdown(invoiceId: number): Observable<any> {
    return this.http.get<any>(`${this.baseService.C_APP_URL}/CustomerInvoiceTaxs/invoice/${invoiceId}`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  getTaxClassifications(invoiceId: number): Observable<any> {
    return this.http.get<any>(`${this.baseService.C_APP_URL}/CustomerInvoiceTaxs/invoice/${invoiceId}/classifications`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }
}







