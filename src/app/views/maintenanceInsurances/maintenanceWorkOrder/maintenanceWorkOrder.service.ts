import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { IMaintenanceWorkOrder } from './maintenanceWorkOrder';
import { ICacheData } from '@/shared/ICacheData';
import { BaseCrudService } from '@/shared/baseCrudService';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceWorkOrderService extends BaseCrudService<any> {

  protected baseUrl: string;
  public CacheData: ICacheData;

  constructor(protected override http: HttpClient, protected override baseService: BaseService) {
    super(http, baseService);
    this.baseUrl = this.baseService.C_APP_URL + '/MaintenanceWorkOrders';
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

  getForAsset(assetId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/assets/${assetId}`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  activeLeaseAllocation(assetId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/assets/${assetId}/lease-allocation`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  createFromRequest(requestId: number, draft: any): Observable<any> {
    return this.http.post<any>(`${this.baseService.C_APP_URL}/MaintenanceRequests/${requestId}/create-work-order`, draft, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  tasks(workOrderId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${workOrderId}/tasks`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  addTask(workOrderId: number, task: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${workOrderId}/tasks`, task, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  updateTask(workOrderId: number, taskId: number, task: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${workOrderId}/tasks/${taskId}`, task, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  removeTask(workOrderId: number, taskId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${workOrderId}/tasks/${taskId}`, { headers: this.headers })
      .pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError));
  }

  estimate(workOrderId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${workOrderId}/estimate`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  estimateHistory(workOrderId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${workOrderId}/estimate-history`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  estimateLines(workOrderId: number, type: 'labour' | 'parts' | 'services'): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${workOrderId}/${type}`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  addEstimateLine(workOrderId: number, type: 'labour' | 'parts' | 'services', line: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/${type}`, line, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  updateEstimateLine(workOrderId: number, type: 'labour' | 'parts' | 'services', lineId: number, line: any): Observable<any> { return this.http.put<any>(`${this.baseUrl}/${workOrderId}/${type}/${lineId}`, line, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  removeEstimateLine(workOrderId: number, type: 'labour' | 'parts' | 'services', lineId: number): Observable<any> { return this.http.delete<any>(`${this.baseUrl}/${workOrderId}/${type}/${lineId}`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  submitEstimate(workOrderId: number, body: any = {}): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/submit-estimate`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  approveEstimate(workOrderId: number, body: any = {}): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/approve-estimate`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  rejectEstimate(workOrderId: number, body: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/reject-estimate`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  returnEstimate(workOrderId: number, body: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/return-estimate`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  reviseEstimate(workOrderId: number, body: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/revise-estimate`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  startExecution(workOrderId: number, body: any = {}): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/start`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  updateTaskProgress(workOrderId: number, taskId: number, body: any): Observable<any> { return this.http.put<any>(`${this.baseUrl}/${workOrderId}/tasks/${taskId}/progress`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  actualCosts(workOrderId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${workOrderId}/actual-costs`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  invoicePayments(workOrderId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/${workOrderId}/invoice-payments`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  invoiceReview(invoiceId: number): Observable<any> { return this.http.get<any>(`${this.baseService.C_APP_URL}/supplier-invoice-review/${invoiceId}`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  reviewInvoice(invoiceId: number, action: 'ACCEPT' | 'REJECT', remarks: string): Observable<any> { return this.http.post<any>(`${this.baseService.C_APP_URL}/supplier-invoice-review/${invoiceId}/actions`, { action, remarks }, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  retryInvoiceAccounting(invoiceId: number): Observable<any> { return this.http.post<any>(`${this.baseService.C_APP_URL}/supplier-invoice-review/${invoiceId}/retry-accounting`, {}, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  downloadInvoiceDocument(invoiceId: number): Observable<Blob> { return this.http.get(`${this.baseService.C_APP_URL}/supplier-invoice-review/${invoiceId}/document`, { headers: this.headers, responseType: 'blob' }).pipe(catchError(this.baseService.handleError)); }
  addActualCost(workOrderId: number, body: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/actual-costs`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  updateActualCost(workOrderId: number, costId: number, body: any): Observable<any> { return this.http.put<any>(`${this.baseUrl}/${workOrderId}/actual-costs/${costId}`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  removeActualCost(workOrderId: number, costId: number): Observable<any> { return this.http.delete<any>(`${this.baseUrl}/${workOrderId}/actual-costs/${costId}`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  submitForVerification(workOrderId: number, body: any = {}): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/submit-for-verification`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  verifyAndComplete(workOrderId: number, body: any = {}): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/verify-complete`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  retryAccounting(workOrderId: number): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/retry-accounting`, {}, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  returnForRework(workOrderId: number, body: any): Observable<any> { return this.http.post<any>(`${this.baseUrl}/${workOrderId}/return-for-rework`, body, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  serviceHistory(assetId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/assets/${assetId}/service-history`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  maintenanceOverview(assetId: number): Observable<any> { return this.http.get<any>(`${this.baseUrl}/assets/${assetId}/maintenance-overview`, { headers: this.headers }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  maintenanceCostSummary(assetId: number, filters: any = {}): Observable<any> { return this.http.get<any>(`${this.baseUrl}/assets/${assetId}/maintenance-cost-summary`, { headers: this.headers, params: filters }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
  dashboard(filters: any = {}): Observable<any> { return this.http.get<any>(`${this.baseUrl}/dashboard`, { headers: this.headers, params: filters }).pipe(tap(data => this.baseService.onTapData(data)), catchError(this.baseService.handleError)); }
}







