import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { ILeadStatus } from './leadStatus';
import { ICacheData } from '@/shared/ICacheData';
import { BaseCrudService } from '@/shared/baseCrudService';
import { LookupService } from '@/shared/lookup.service';

@Injectable({
  providedIn: 'root'
})
export class LeadStatusService extends BaseCrudService<any> {

  protected baseUrl: string;
  public CacheData: ICacheData;

  constructor(
    protected override http: HttpClient,
    protected override baseService: BaseService,
    private readonly lookupService: LookupService
  ) {
    super(http, baseService);
    this.baseUrl = this.baseService.C_APP_URL + '/LeadStatuss';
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

  override create(obj: any): Observable<any> {
    return super.create(obj).pipe(tap(() => this.lookupService.invalidateLeadStatuses()));
  }

  override update(id: number, obj: any): Observable<any> {
    return super.update(id, obj).pipe(tap(() => this.lookupService.invalidateLeadStatuses()));
  }

  override delete(id: number): Observable<{}> {
    return super.delete(id).pipe(tap(() => this.lookupService.invalidateLeadStatuses()));
  }
}







