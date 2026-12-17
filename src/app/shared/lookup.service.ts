import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, catchError, expand, map, reduce, shareReplay, throwError } from 'rxjs';
import { BaseService } from './IBaseService';
import { ISelectItem } from './ISelectItem';
import { LookupInvalidationService } from './lookup-invalidation.service';

/**
 * Caches stable, tenant-scoped reference data for the lifetime of the signed-in
 * session. The policy intentionally excludes high-cardinality transactional
 * data such as assets, contracts, invoices, and quotes.
 */
@Injectable({ providedIn: 'root' })
export class LookupService {
  private readonly cachedLookupTypes = new Set([
    'asset-categories',
    'asset-types',
    'asset-makes',
    'asset-models',
    'asset-statuses',
    'asset-attribute-definitions',
    'asset-compliance-types',
    'asset-condition-grades',
    'asset-document-purposes',
    'asset-event-types',
    'asset-inspection-statuses',
    'asset-measure-definitions',
    'asset-reading-sources',
    'asset-valuation-types',
    'asset-verification-statuses',
    'asset-warranty-statuses',
    'asset-warranty-types',
    'parties',
    'party-contacts',
    'party-locations',
    'party-billing-locations',
    'party-delivery-locations',
    'party-gst-registrations',
    'customer-profiles',
    'customer-parties',
    'customer-departments',
    'supplier-profiles',
    'supplier-parties',
    'service-provider-parties',
    'party-bank-accounts',
    'organisations',
    'organisation-units',
    'locations',
    'cost-centres',
    'profit-centres',
    'departments',
    'asset-users',
    'internal-application-users',
    'lead-sources',
    'lead-statuses',
    'opportunity-stages',
    'quote-statuses',
    'credit-application-statuses',
    'lease-contract-statuses',
    'maintenance-types',
    'insurance-coverage-types',
    'purchase-order-statuses',
    'purchase-requisition-statuses',
    'goods-receipt-statuses',
    'billing-run-statuses',
    'invoice-statuses',
    'receipt-statuses',
    'unit-of-measures',
    'application-users',
    'roles',
    'permissions',
    'journal-accounts',
    'account-opening-accounts',
    'party-opening-control-accounts',
    'tenant-email-profiles',
    'tenant-notifications',
    'lease-services'
  ]);
  private readonly resourceLookupTypes: Record<string, string[]> = {
    assetcategorys: ['asset-categories', 'asset-types', 'asset-makes', 'asset-models', 'asset-attribute-definitions', 'asset-measure-definitions'],
    assettypes: ['asset-types', 'asset-models', 'asset-measure-definitions'],
    assetmakes: ['asset-makes', 'asset-models'],
    assetmodels: ['asset-models'],
    assetstatuss: ['asset-statuses'],
    assetattributedefinitions: ['asset-attribute-definitions'],
    assetcompliancetypes: ['asset-compliance-types'],
    assetconditiongrades: ['asset-condition-grades'],
    assetusers: ['asset-users'],
    // The qualified-party lists resolve their display data from Partys.
    partys: ['parties', 'customer-parties', 'supplier-parties', 'service-provider-parties'],
    partyroles: ['service-provider-parties'],
    partylocations: ['party-locations', 'party-billing-locations', 'party-delivery-locations'],
    partycontacts: ['party-contacts'],
    partygstregistrations: ['party-gst-registrations'],
    partybankaccounts: ['party-bank-accounts'],
    // Customer/supplier profiles power both their profile lookups and the
    // corresponding qualified-party lookup.
    customerprofiles: ['customer-profiles', 'customer-parties'],
    supplierprofiles: ['supplier-profiles', 'supplier-parties'],
    customerdepartments: ['customer-departments'],
    organisations: ['organisations', 'organisation-units', 'cost-centres', 'profit-centres'],
    organisationunits: ['organisation-units', 'cost-centres', 'profit-centres'],
    locations: ['locations'],
    costcentres: ['cost-centres'],
    profitcentres: ['profit-centres'],
    departments: ['departments'],
    applicationusers: ['application-users', 'internal-application-users'],
    tenantemailprofiles: ['tenant-email-profiles'],
    tenantnotifications: ['tenant-notifications'],
    roles: ['roles'],
    permissions: ['permissions'],
    leadsources: ['lead-sources'],
    leadstatuss: ['lead-statuses'],
    opportunitystages: ['opportunity-stages'],
    quotestatuss: ['quote-statuses'],
    creditapplicationstatuss: ['credit-application-statuses'],
    leasecontractstatuss: ['lease-contract-statuses'],
    maintenancetypes: ['maintenance-types'],
    insurancecoveragetypes: ['insurance-coverage-types'],
    purchaseorderstatuss: ['purchase-order-statuses'],
    purchaserequisitionstatuss: ['purchase-requisition-statuses'],
    goodsreceiptstatuss: ['goods-receipt-statuses'],
    billingrunstatuss: ['billing-run-statuses'],
    invoicestatuss: ['invoice-statuses'],
    receiptstatuss: ['receipt-statuses'],
    leaseservices: ['lease-services'],
    accountheads: ['journal-accounts', 'account-opening-accounts', 'party-opening-control-accounts'],
    picklistitems: [
      'unit-of-measures',
      'asset-document-purposes',
      'asset-event-types',
      'asset-inspection-statuses',
      'asset-reading-sources',
      'asset-valuation-types',
      'asset-verification-statuses',
      'asset-warranty-statuses',
      'asset-warranty-types'
    ]
  };
  private readonly cache = new Map<string, Observable<ISelectItem[]>>();

  constructor(
    private readonly http: HttpClient,
    private readonly baseService: BaseService,
    private readonly lookupInvalidation: LookupInvalidationService
  ) {
    this.baseService.isTokenUpdated().subscribe(() => this.clear());
    this.baseService.lookupResourceChanged().subscribe(resourceUrl => this.invalidateResource(resourceUrl));
    this.lookupInvalidation.resourceChanged().subscribe(resourceUrl => this.invalidateResource(resourceUrl));
  }

  getEntityLookupOptions(
    lookupType: string,
    tenantId: number | string,
    selectedId?: number | string,
    filters: Record<string, number> = {},
    valueMode: 'id' | 'reference' = 'id',
    preserveServerOrder = false
  ): Observable<ISelectItem[]> {
    const normalizedLookupType = lookupType.trim().toLowerCase();
    if (!this.cachedLookupTypes.has(normalizedLookupType)) {
      return this.load(normalizedLookupType, tenantId, selectedId, filters, valueMode, preserveServerOrder);
    }

    const key = this.cacheKey(normalizedLookupType, tenantId, selectedId, filters, valueMode, preserveServerOrder);
    const cached = this.cache.get(key);
    if (cached) return this.copyItems(cached);

    const request = this.load(normalizedLookupType, tenantId, selectedId, filters, valueMode, preserveServerOrder).pipe(
      // Do not retain failed requests; the next visit must be able to retry.
      catchError(error => {
        this.cache.delete(key);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.cache.set(key, request);
    return this.copyItems(request);
  }

  invalidate(lookupType: string): void {
    const prefix = `${lookupType.trim().toLowerCase()}|`;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) this.cache.delete(key);
    }
  }

  invalidateAssetCategories(): void {
    this.invalidate('asset-categories');
    // Type options carry the category relationship and must be rebuilt too.
    this.invalidate('asset-types');
  }

  invalidateAssetTypes(): void {
    this.invalidate('asset-types');
  }

  invalidateAssetStatuses(): void {
    this.invalidate('asset-statuses');
  }

  invalidateParties(): void {
    this.invalidate('parties');
  }

  invalidateOrganisations(): void {
    this.invalidate('organisations');
    this.invalidate('organisation-units');
  }

  invalidateOrganisationUnits(): void {
    this.invalidate('organisation-units');
  }

  invalidateLocations(): void {
    this.invalidate('locations');
  }

  invalidateLeadSources(): void {
    this.invalidate('lead-sources');
  }

  invalidateLeadStatuses(): void {
    this.invalidate('lead-statuses');
  }

  invalidateApplicationUsers(): void {
    this.invalidate('application-users');
  }

  clear(): void {
    this.cache.clear();
  }

  private invalidateResource(resourceUrl: string): void {
    const path = resourceUrl.split('?')[0];
    const apiPath = path.split(/\/api\//i)[1] || path;
    const resource = apiPath.split('/').filter(Boolean)[0]?.toLowerCase();
    if (!resource) return;
    for (const lookupType of this.resourceLookupTypes[resource] || []) this.invalidate(lookupType);
  }

  private load(
    lookupType: string,
    tenantId: number | string,
    selectedId: number | string | undefined,
    filters: Record<string, number>,
    valueMode: 'id' | 'reference',
    preserveServerOrder: boolean
  ): Observable<ISelectItem[]> {
    const page = (skip: number) => {
      const params = new URLSearchParams({ tenantId: String(tenantId), pageSize: '100', skip: String(skip) });
      if (selectedId) params.set(valueMode === 'reference' ? 'selectedValue' : 'selectedId', String(selectedId));
      for (const [field, value] of Object.entries(filters)) {
        if (value > 0) params.set(`filters[${field}]`, String(value));
      }
      return this.http.get<any>(`${this.baseService.C_APP_URL}/Lookups/${lookupType}?${params}`, {
        headers: this.baseService.getHeaders()
      }).pipe(map(response => ({ skip, rows: response.data || [] as any[] })));
    };

    return page(0).pipe(
      expand(result => result.rows.length === 100 ? page(result.skip + 100) : EMPTY),
      reduce((items, result) => [...items, ...result.rows], [] as any[]),
      map(items => {
        const options = [...new Map(items.map(item => [item.Id, item])).values()].map(item => ({
          Id: item.Id,
          Value: valueMode === 'reference'
            ? (item.ReferenceValue || item.ProfileCode || item.Code || item.Value)
            : item.Id,
          Text: item.DisplayText,
          Category: item.Code,
          ParentId: item.ParentId,
          IsQualified: item.IsQualified === true
        }));
        return preserveServerOrder ? options : this.sortSelectItems(options);
      })
    );
  }

  private cacheKey(
    lookupType: string,
    tenantId: number | string,
    selectedId: number | string | undefined,
    filters: Record<string, number>,
    valueMode: 'id' | 'reference',
    preserveServerOrder: boolean
  ): string {
    const normalizedFilters = Object.entries(filters)
      .filter(([, value]) => value > 0)
      .sort(([left], [right]) => left.localeCompare(right));
    return [lookupType, tenantId, selectedId ?? '', valueMode, preserveServerOrder, JSON.stringify(normalizedFilters)].join('|');
  }

  private copyItems(source: Observable<ISelectItem[]>): Observable<ISelectItem[]> {
    return source.pipe(map(items => items.map(item => ({ ...item }))));
  }

  private sortSelectItems(items: ISelectItem[]): ISelectItem[] {
    return [...items].sort((left, right) =>
      String(left.Text ?? '').localeCompare(String(right.Text ?? ''), 'en', { numeric: true, sensitivity: 'base' })
    );
  }
}
