import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { ISelectItem } from '@/shared/ISelectItem';
import { LookupInvalidationService } from '@/shared/lookup-invalidation.service';

/**
 * Lookups used by the platform administration screens.  A PlatformAdmin is
 * intentionally not tied to one tenant, so these cannot use the normal
 * tenant-scoped lookup helper.
 */
@Injectable({ providedIn: 'root' })
export class PlatformAdminLookupService {
  private readonly cache = new Map<string, Observable<ISelectItem[]>>();

  constructor(
    private readonly http: HttpClient,
    private readonly baseService: BaseService,
    private readonly lookupInvalidation: LookupInvalidationService
  ) {
    this.baseService.isTokenUpdated().subscribe(() => this.clear());
    this.baseService.lookupResourceChanged().subscribe(() => this.clear());
    this.lookupInvalidation.resourceChanged().subscribe(() => this.clear());
  }

  getTenants(selectedId?: number): Observable<ISelectItem[]> {
    return this.getOptions('/Tenants', selectedId, item =>
      `${item.TenantCode || item.TenantId || item.Id} - ${item.TenantName || item.LegalName || 'Tenant'}`);
  }

  getFeatureDefinitions(selectedId?: number): Observable<ISelectItem[]> {
    // The API intentionally retains /api/features as its stable public route.
    return this.getOptions('/Features', selectedId, item =>
      `${item.FeatureCode || item.FeatureId || item.Id} - ${item.FeatureName || 'Feature definition'}`);
  }

  getSubscriptionPlans(selectedId?: number): Observable<ISelectItem[]> {
    return this.getOptions('/SubscriptionPlans', selectedId, item =>
      `${item.PlanCode || item.SubscriptionPlanId || item.Id} - ${item.PlanName || 'Subscription plan'}`);
  }

  getPicklistOptions(tenantId: number, category: string): Observable<ISelectItem[]> {
    return this.getCached(`tenant-picklist|${tenantId}|${category.toLowerCase()}`, () => this.http
      .get<any>(`${this.baseService.C_APP_URL}/PicklistItems/GetByCategory/${encodeURIComponent(category)}?tenantId=${tenantId}`, {
        headers: this.baseService.getHeaders()
      })
      .pipe(map(response => this.toPicklistOptions(response?.data || []))));
  }

  getSystemPicklistOptions(category: string): Observable<ISelectItem[]> {
    return this.getCached(`system-picklist|${category.toLowerCase()}`, () => this.http
      .get<any>(`${this.baseService.C_APP_URL}/PicklistItems/system/${encodeURIComponent(category)}`, {
        headers: this.baseService.getHeaders()
      })
      .pipe(map(response => this.toPicklistOptions(response?.data || []))));
  }

  private getOptions(path: string, selectedId: number | undefined, label: (item: any) => string): Observable<ISelectItem[]> {
    return this.getCached(`options|${path}`, () => this.http
      .get<any>(`${this.baseService.C_APP_URL}${path}`, { headers: this.baseService.getHeaders() })
      .pipe(map(response => {
        const options = this.toOptions(response?.data || [], label);
        return options;
      }))).pipe(map(options => selectedId && !options.some(option => option.Id === selectedId)
      ? [...options, { Id: selectedId, Value: String(selectedId), Text: String(selectedId) }]
      : options.map(option => ({ ...option }))));
  }

  private getCached(key: string, load: () => Observable<ISelectItem[]>): Observable<ISelectItem[]> {
    const cached = this.cache.get(key);
    if (cached) return cached.pipe(map(options => options.map(option => ({ ...option }))));

    const request = load().pipe(
      catchError(error => {
        this.cache.delete(key);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.cache.set(key, request);
    return request.pipe(map(options => options.map(option => ({ ...option }))));
  }

  private clear(): void {
    this.cache.clear();
  }

  private toOptions(items: any[], label: (item: any) => string): ISelectItem[] {
    return [...items]
      .map(item => ({ Id: Number(item.Id), Value: String(item.Id), Text: label(item) }))
      .sort((left, right) => left.Text.localeCompare(right.Text, 'en', { numeric: true, sensitivity: 'base' }));
  }

  private toPicklistOptions(items: any[]): ISelectItem[] {
    return [...items]
      .map(item => ({ Id: Number(item.Id), Value: item.ItemName, Text: item.Description || item.ItemName }))
      .sort((left, right) => left.Text.localeCompare(right.Text, 'en', { numeric: true, sensitivity: 'base' }));
  }
}
