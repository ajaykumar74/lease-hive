import { DestroyRef, Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { BaseService } from './IBaseService';
import { BehaviorSubject, EMPTY, Observable, Subject, auditTime, catchError, distinctUntilChanged, map, shareReplay, startWith, switchMap, throwError } from 'rxjs';

import { DatePipe } from '@angular/common';
import { environment } from 'src/environments/environment';
import { loggedInUser } from './IloggedInUser';
import { IBrandPartner } from '@/views/brandPartner/brandPartner';
import { ISelectItem } from './ISelectItem';
import { PermissionService } from './security/permission.service';
import { LookupService } from './lookup.service';

@Injectable({
  providedIn: 'root',
})


export class LoggedInUserService {

  private loggedInUserSubject: BehaviorSubject<loggedInUser>;
  public loggedInUserEvent$: Observable<loggedInUser>;
  private datePipe: DatePipe = new DatePipe('en-US');
  private picklistCache = new Map<string, ISelectItem[]>();
  private currentApplicationUser$?: Observable<any>;
  // private _brandPartner : IBrandPartner ;
  constructor(
    private http: HttpClient,
    private baseService: BaseService,
    private permissionService: PermissionService,
    private lookupService: LookupService
  ) {
    this.initializeProperties();
    this.baseService.isTokenUpdated().subscribe(token => {
      this.currentApplicationUser$ = undefined;
    });
  }

  public get loggedInUser(): loggedInUser {
    return this.loggedInUserSubject.value;
  }

  public get IsGlobalAdmin(): boolean {
    return this.loggedInUser.Username.toLowerCase().includes("@fleethive.ai") && this.loggedInUser.Role.toLowerCase().includes("partnerowner");

  }
  
  public get IsBrandPartner(): boolean {
    return this.loggedInUser.Role.toLowerCase().includes("partnerowner");
  }

  /** Identity roles are the source for selecting the customer-facing shell. */
  public get isCustomerPortalUser(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(customer_portal_admin|customer_portal_user|customerportaladmin|customerportaluser)(?=$|[,\s])/i.test(role);
  }

  public get isCustomerPortalAdmin(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(customer_portal_admin|customerportaladmin)(?=$|[,\s])/i.test(role);
  }

  /** Identity roles choose the supplier-only shell and route guard. */
  public get isSupplierPortalUser(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(supplier_portal_admin|supplier_portal_user|supplierportaladmin|supplierportaluser)(?=$|[,\s])/i.test(role);
  }

  public get isSupplierPortalAdmin(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(supplier_portal_admin|supplierportaladmin)(?=$|[,\s])/i.test(role);
  }

  /** Service-provider identities are restricted to the maintenance workspace. */
  public get isServiceProviderPortalUser(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(service_provider_portal_admin|service_provider_portal_user|serviceproviderportaladmin|serviceproviderportaluser)(?=$|[,\s])/i.test(role);
  }

  public get isServiceProviderPortalAdmin(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /(^|[,\s])(service_provider_portal_admin|serviceproviderportaladmin)(?=$|[,\s])/i.test(role);
  }

  public get isPlatformAdmin(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /platform[\s_-]*admin/i.test(role);
  }

  /** Tenant subscription details are visible only to tenant administrators. */
  public get isTenantAdministrator(): boolean {
    const role = this.loggedInUser?.Role || '';
    return /tenant[\s_-]*(admin|administrator)/i.test(role);
  }
  
  public get getRecordId(): number {
    if (this.loggedInUser.AccountType == 'Customer') {
      return this.loggedInUser.Customer.Id;
    }
    else {
      return this.loggedInUser.BrandPartner.Id;
    }

  }
  public get getRecordType(): string {
    return this.loggedInUser.AccountType;

  }

  /* 
    get brandPartner(): IBrandPartner {
      return this._brandPartner;
    }
  
    set brandPartner(obj: IBrandPartner) {
      this._brandPartner = obj;
    } */


  /* get serviceOperator(): IServiceOperator {
    return this._serviceOperator;
  }

  set serviceOperator(obj: IServiceOperator) {
    this._serviceOperator = obj;
  } */
  private subject = new Subject<any>();
  getMessage(): Observable<any> {
    return this.loggedInUserSubject.asObservable();
  }

  // Initialize properties
  private initializeProperties(): void {
    const storedUser = localStorage.getItem('loggedInUser');
    const user = storedUser ? JSON.parse(storedUser) : null;
    this.loggedInUserSubject = new BehaviorSubject<loggedInUser>(
      user
    );
    this.baseService.timeZoneId = user?.BrandPartner?.TimeZone;

    this.loggedInUserEvent$ = this.loggedInUserSubject.asObservable();
    this.restorePicklistCache();
  }


  public updateloggedInUser(user: loggedInUser): void {
    // A login refresh can represent a tenant or permission-context change.
    this.lookupService.clear();
    this.clearPicklistCache();
    this.currentApplicationUser$ = undefined;
    localStorage.setItem('loggedInUser', JSON.stringify(user));
    this.baseService.timeZoneId = user.BrandPartner?.TimeZone;
    this.loggedInUserSubject.next(user);
    user.Name = user.Username.split('@')[0];
  }


  public logout(): void {
    this.permissionService.clear();
    this.currentApplicationUser$ = undefined;
    this.loggedInUserSubject.next(null);
    this.baseService.updateJwtToken('');
    localStorage.removeItem('loggedInUser'); // Clear stored user
    localStorage.removeItem('jwt'); // Clear token from local storage
    localStorage.removeItem('refreshToken');
    this.baseService.resetProperties(); // Reset all properties in BaseService
    this.clearPicklistCache();

  }


  get headers(): HttpHeaders {
    return this.baseService.getHeaders();
  }

  loadPicklistCache(): Observable<void> {
    const tenant = this.loggedInUser?.Tenant;
    const tenantId = tenant?.Id ?? tenant?.TenantId;
    if (!tenantId) return throwError(() => 'Tenant information is not available for the logged-in user.');
    const url = `${this.baseService.C_APP_URL}/PicklistItems/bootstrap?tenantId=${tenantId}`;
    return this.http.get<any>(url, { headers: this.headers }).pipe(
      map(response => {
        this.picklistCache.clear();
        for (const item of (response.data || [])) {
          const key = this.normalizePicklistCategory(item.Category);
          const options = this.picklistCache.get(key) || [];
          options.push({ Id: item.Id, Value: item.ItemName, Text: item.Description || item.ItemName });
          this.picklistCache.set(key, options);
        }
        const tenant = this.loggedInUser?.Tenant;
        const tenantId = tenant?.Id ?? tenant?.TenantId;
        sessionStorage.setItem('picklistCache', JSON.stringify({ tenantId, items: response.data || [] }));
      })
    );
  }

  refreshPicklistCache(): Observable<void> {
    return this.loadPicklistCache();
  }

  getPicklistOptions(category: string): ISelectItem[] {
    return this.sortSelectItems(this.picklistCache.get(this.normalizePicklistCategory(category)) || []);
  }

  /**
   * Returns only values configured directly by the signed-in tenant.  This is
   * used where a system default must not be selectable as a tenant decision.
   */
  getTenantPicklistOptions(category: string): Observable<ISelectItem[]> {
    const tenant = this.loggedInUser?.Tenant;
    const tenantId = tenant?.Id ?? tenant?.TenantId;
    if (!tenantId) return throwError(() => 'Tenant information is not available for the logged-in user.');

    const encodedCategory = encodeURIComponent(category);
    const url = `${this.baseService.C_APP_URL}/PicklistItems/GetByCategory/${encodedCategory}`;
    return this.http.get<any>(url, { headers: this.headers }).pipe(
      map(response => this.sortSelectItems((response.data || [])
        .filter((item: any) => item.TenantId === tenantId)
        .map((item: any) => ({
          Id: item.Id,
          Value: item.ItemName,
          Text: item.Description || item.ItemName
        }))))
    );
  }

  /** Returns the tenant's effective values, including active system defaults. */
  getAvailablePicklistOptions(category: string): Observable<ISelectItem[]> {
    const encodedCategory = encodeURIComponent(category);
    const url = `${this.baseService.C_APP_URL}/PicklistItems/GetByCategory/${encodedCategory}`;
    return this.http.get<any>(url, { headers: this.headers }).pipe(
      map(response => this.sortSelectItems((response.data || []).map((item: any) => ({
        Id: item.Id,
        Value: item.ItemName,
        Text: item.Description || item.ItemName
      }))))
    );
  }

  clearPicklistCache(): void {
    this.picklistCache.clear();
    sessionStorage.removeItem('picklistCache');
  }

  private restorePicklistCache(): void {
    const stored = sessionStorage.getItem('picklistCache');
    if (!stored) return;
    try {
      const cached = JSON.parse(stored);
      const tenant = this.loggedInUser?.Tenant;
      const tenantId = tenant?.Id ?? tenant?.TenantId;
      if (!tenantId || cached.tenantId !== tenantId) {
        sessionStorage.removeItem('picklistCache');
        return;
      }
      for (const item of (cached.items || [])) {
        const key = this.normalizePicklistCategory(item.Category);
        const options = this.picklistCache.get(key) || [];
        options.push({ Id: item.Id, Value: item.ItemName, Text: item.Description || item.ItemName });
        this.picklistCache.set(key, options);
      }
    } catch {
      sessionStorage.removeItem('picklistCache');
    }
  }

  private normalizePicklistCategory(category: string): string {
    return (category || '').trim().toLowerCase();
  }

  /** Load every page so entity dropdown filtering is not limited to the first 100 rows. */
  getEntityLookupOptions(
    lookupType: string,
    selectedId?: number | string,
    filters: Record<string, number> = {},
    valueMode: 'id' | 'reference' = 'id',
    preserveServerOrder = false
  ): Observable<ISelectItem[]> {
    const tenant = this.loggedInUser?.Tenant;
    const tenantId = tenant?.Id ?? tenant?.TenantId;
    if (!tenantId) return throwError(() => 'Tenant information is not available for the logged-in user.');

    return this.lookupService.getEntityLookupOptions(
      lookupType,
      tenantId,
      selectedId,
      filters,
      valueMode,
      preserveServerOrder
    );
  }

  getAssetOptionsForCategory(categoryName: string, selectedId?: number): Observable<ISelectItem[]> {
    const normalizedCategoryName = (categoryName || '').trim().toLocaleLowerCase();
    return this.getEntityLookupOptions('asset-categories').pipe(
      map(categories => {
        const category = categories.find(option =>
          (option.Category || '').trim().toLocaleLowerCase() === normalizedCategoryName ||
          (option.Text || '').split(' - ').pop()?.trim().toLocaleLowerCase() === normalizedCategoryName);

        if (!category?.Id) {
          throw new Error(`Asset category '${categoryName}' is not configured for this tenant.`);
        }

        return category.Id;
      }),
      switchMap(assetCategoryId => this.getEntityLookupOptions('assets', selectedId, { AssetCategoryId: assetCategoryId }))
    );
  }

  /** Reload after edit-form hydration or parent changes; cancel stale requests and clean up on navigation. */
  bindEntityLookup(
    form: FormGroup,
    field: string,
    lookupType: string,
    assign: (options: ISelectItem[]) => void,
    onError: (error: any) => void,
    destroyRef: DestroyRef,
    parentFields: Record<string, string> = {},
    valueMode: 'id' | 'reference' = 'id',
    allowUnfilteredWhenParentsMissing = false,
    preserveSelectionWhenParentsMissing = false
  ): void {
    form.valueChanges.pipe(
      startWith(null),
      auditTime(0),
      map(() => ({
        selectedId: valueMode === 'reference' ? (form.get(field)?.value || undefined) : (Number(form.get(field)?.value) || undefined),
        filters: Object.fromEntries(Object.entries(parentFields).map(([filter, control]) => [filter, Number(form.get(control)?.value) || 0]))
      })),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      switchMap(({ selectedId, filters }) => {
        assign([]);
        const parentsMissing = Object.keys(parentFields).length > 0 && Object.values(filters).some(value => value <= 0);
        // Most dependent dropdowns must stay empty until their parents are selected.
        // Owner fields can opt in to the tenant-scoped list so the current user remains a valid default.
        if (parentsMissing && !allowUnfilteredWhenParentsMissing) {
          if (selectedId && !preserveSelectionWhenParentsMissing) form.get(field)?.setValue(null, { emitEvent: false });
          return EMPTY;
        }
        return this.getEntityLookupOptions(
          lookupType,
          selectedId,
          parentsMissing ? {} : filters,
          valueMode,
          ['lead-statuses', 'opportunity-stages', 'credit-application-statuses'].includes(lookupType.trim().toLowerCase())
        ).pipe(
          map(options => {
            assign(options);
            const selectionExists = options.some(option => valueMode === 'reference'
              ? String(option.Value).trim() === String(selectedId).trim()
              : option.Id === selectedId);
            if (selectedId && !selectionExists) form.get(field)?.setValue(null);
          }),
          catchError(error => { onError(error); return EMPTY; })
        );
      }),
      takeUntilDestroyed(destroyRef)
    ).subscribe();
  }

  /** Bind an ID selector to the record type chosen in a companion reference-type control. */
  bindReferenceTypeLookup(
    form: FormGroup,
    referenceTypeField: string,
    referenceIdField: string,
    assign: (options: ISelectItem[]) => void,
    onError: (error: any) => void,
    destroyRef: DestroyRef,
    lookupTypes: Record<string, string>
  ): void {
    form.valueChanges.pipe(
      startWith(null),
      auditTime(0),
      map(() => ({
        referenceType: String(form.get(referenceTypeField)?.value || '').trim().toUpperCase(),
        selectedId: Number(form.get(referenceIdField)?.value) || undefined
      })),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      switchMap(({ referenceType, selectedId }) => {
        const lookupType = lookupTypes[referenceType];
        assign([]);
        if (!lookupType) {
          if (selectedId) form.get(referenceIdField)?.setValue(null, { emitEvent: false });
          return EMPTY;
        }

        return this.getEntityLookupOptions(lookupType, selectedId).pipe(
          map(options => {
            assign(options);
            if (selectedId && !options.some(option => option.Id === selectedId)) form.get(referenceIdField)?.setValue(null);
          }),
          catchError(error => { onError(error); return EMPTY; })
        );
      }),
      takeUntilDestroyed(destroyRef)
    ).subscribe();
  }

  getLookupOptions(
    lookupType: string,
    selectedId?: number,
    filters?: { partyId?: number; organisationId?: number; organisationUnitId?: number }
  ): Observable<ISelectItem[]> {
    const entityFilters: Record<string, number> = {};
    if (filters?.partyId) entityFilters['PartyId'] = filters.partyId;
    if (filters?.organisationId) entityFilters['OrganisationId'] = filters.organisationId;
    if (filters?.organisationUnitId) entityFilters['DefaultOrganisationUnitId'] = filters.organisationUnitId;
    return this.getEntityLookupOptions(
      lookupType,
      selectedId,
      entityFilters,
      'id',
      ['lead-statuses', 'opportunity-stages'].includes(lookupType.trim().toLowerCase())
    );
  }

  getPartyOptions(selectedId?: number): Observable<ISelectItem[]> {
    return this.getEntityLookupOptions('parties', selectedId);
  }

  getOrganisationOptions(selectedId?: number): Observable<ISelectItem[]> {
    return this.getEntityLookupOptions('organisations', selectedId);
  }

  getApplicationUserOptions(selectedId?: number, organisationUnitId?: number): Observable<ISelectItem[]> {
    return this.getEntityLookupOptions(
      'application-users',
      selectedId,
      organisationUnitId ? { DefaultOrganisationUnitId: organisationUnitId } : {}
    );
  }

  /** Returns the signed-in AppUser once per authenticated session. */
  getCurrentApplicationUser(): Observable<any> {
    if (this.currentApplicationUser$) return this.currentApplicationUser$;

    const request = this.http.get<any>(`${this.baseService.C_APP_URL}/ApplicationUsers/current`, { headers: this.headers }).pipe(
      map(response => {
        this.baseService.onTapData(response);
        return response;
      }),
      catchError(error => {
        this.currentApplicationUser$ = undefined;
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.currentApplicationUser$ = request;
    return request;
  }

  /** Resolve the tenant AppUser ID from the cached signed-in user record. */
  getCurrentApplicationUserId(): Observable<number> {
    return this.getCurrentApplicationUser().pipe(
      map(response => {
        const id = Number(response?.data?.Id);
        if (!Number.isSafeInteger(id) || id <= 0) {
          throw new Error('The signed-in user does not have an active application-user record.');
        }

        return id;
      })
    );
  }

  private sortSelectItems(items: ISelectItem[]): ISelectItem[] {
    return [...items].sort((left, right) =>
      String(left.Text ?? '').localeCompare(String(right.Text ?? ''), 'en', { numeric: true, sensitivity: 'base' })
    );
  }


  invalidateCache(cacheData: CacheData) {
    if (cacheData == CacheData.VehicleCategory) {

    }
    else if (cacheData == CacheData.Customer) {

    }
  }

  fetchAsPromise(url) {
    const headers = this.baseService.getHeaders();
    return this.http
      .get(url, { headers })
      .toPromise();
  }

  //"yyyy-MM-dd
  formatDate(date): String {
    var d = new Date(date),
      month = '' + (d.getMonth() + 1),
      day = '' + d.getDate(),
      year = d.getFullYear();

    if (month.length < 2)
      month = '0' + month;
    if (day.length < 2)
      day = '0' + day;

    return [year, month, day].join('-');
  }

  convertTZ(date, tzString) {
    var retDate;
    if (typeof date === "string") {
      var dt = new Date(date);
      retDate = new Date(dt.toLocaleString("en-US", { timeZone: tzString }));
    }
    else {
      retDate = new Date(date.toLocaleString("en-US", { timeZone: tzString }));
    }
    return retDate;
  }

  getJsonDate(date: any) {
    var retDate;
    var tzString = 'Asia/Kolkata';
    if (environment.envName == 'prod' || environment.envName == 'qa') {
      tzString = 'America/Los_Angeles';
    }

    if (date == null) {
      date = new Date(-8640000000000000);
    }

    if (typeof date === "string") {
      var dt = new Date(date);
      retDate = new Date(dt.toLocaleString("en-US", { timeZone: tzString }));
    }
    else {
      retDate = new Date(date.toLocaleString("en-US", { timeZone: tzString }));
    }

    var d = new Date(); // for now 
    retDate.setHours(d.getUTCHours());
    retDate.setMinutes(d.getUTCMinutes());
    retDate.setSeconds(d.getUTCSeconds());
    let formattedDate = this.datePipe.transform(retDate, 'yyyy-MM-ddTHH:mm:ss') + 'Z';

    return formattedDate;
  }

  getJsonDateWithTime(datepart: Date, timepart: Date) {
    var retDate;
    var tzString = 'Asia/Kolkata';
    if (environment.envName == 'prod' || environment.envName == 'qa') {
      tzString = 'America/Los_Angeles';
    }

    retDate = new Date(datepart.toLocaleString("en-US", { timeZone: tzString }));
    retDate.setHours(timepart.getUTCHours());
    retDate.setMinutes(timepart.getUTCMinutes());
    retDate.setSeconds(timepart.getUTCSeconds());
    let formattedDate = this.datePipe.transform(retDate, 'yyyy-MM-ddTHH:mm:ss') + 'Z';
    return formattedDate;
  }



  // convertJsonDateToDate(date): any {
  //   if (date == null) {
  //     date = new Date(-8640000000000000);
  //   }
  //   if (typeof date === "string") {
  //     var dt = new Date(date);
  //     if (dt.getFullYear() == 1) {
  //       return null;
  //     }
  //     else {
  //       return dt;
  //     }
  //   }
  // }


  generateReadableTransactionId(): string {
    const datePart = this.getTodayDate(); // e.g., 20250531
    const randomPart = this.getRandomCode(6); // e.g., AB123C
    return `TXN-${datePart}-${randomPart}`;
  }

  getTodayDate(): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  }

  getRandomCode(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}

export enum Operator {
  EqualTo,
  NotEqualTo,
  NotEqualToNullable,
  EqualToNullable,
  Contains,
  EndsWith,
  StartWith,
  GreaterThan,
  LessThan,
  GreaterThanEqualTo,
  LessThanEqualTo,
  Between,
  Range
}

export enum CombineCriteriaType {
  None,
  CombineOR,
  CombineAnd,
  CombineORExact,
  CombineAndExact
}


export enum DataType {
  Text,
  TextExact,
  Amount,
  Int,
  Date,
  bit
}


export enum CacheData {
  Labours,
  Agents,
  PickList,
  Carrier,
  Chamber,
  Customer,
  Driver,
  Supplier,
  Item,
  InvItem,
  VehicleCategory
}



export interface IStateData {
  Id: number;
  Name: string;
  Data: any;
  RecordType: string;
}



