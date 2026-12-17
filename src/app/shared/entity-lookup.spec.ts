import { DestroyRef } from '@angular/core';
import { fakeAsync, tick } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { EMPTY, firstValueFrom, of, Subject } from 'rxjs';
import { LoggedInUserService } from './LoggedInUserService';
import { ISelectItem } from './ISelectItem';
import { LookupService } from './lookup.service';

describe('Entity lookups', () => {
  let service: LoggedInUserService;
  let get: jasmine.Spy;
  let resourceChanges: Subject<string>;

  beforeEach(() => {
    // Isolate lookup behavior from login/session restoration.
    service = Object.create(LoggedInUserService.prototype);
    Object.defineProperty(service, 'loggedInUser', { value: { Tenant: { Id: 7 } }, configurable: true });
    get = jasmine.createSpy('get');
    resourceChanges = new Subject<string>();
    const baseService = {
      C_APP_URL: '/api',
      getHeaders: () => ({}),
      isTokenUpdated: () => EMPTY,
      lookupResourceChanged: () => resourceChanges.asObservable()
    };
    Object.assign(service, {
      http: { get },
      baseService,
      lookupService: new LookupService({ get } as any, baseService as any, { resourceChanged: () => EMPTY } as any)
    });
  });

  it('loads subsequent pages, sends tenant/selection/parent filters, and returns numeric IDs', async () => {
    get.and.callFake((url: string) => {
      const params = new URL(url, 'https://example.test').searchParams;
      expect(params.get('tenantId')).toBe('7');
      expect(params.get('selectedId')).toBe('500');
      expect(params.get('filters[LeaseContractId]')).toBe('12');
      return of({ data: params.get('skip') === '0'
        ? [{ Id: 500, DisplayText: 'Selected inactive record' }, ...Array.from({ length: 99 }, (_, i) => ({ Id: i + 1, DisplayText: `Record ${i + 1}` }))]
        : [{ Id: 101, DisplayText: 'Second page' }] });
    });
    const items = await firstValueFrom(service.getEntityLookupOptions('assets', 500, { LeaseContractId: 12 }));
    expect(get).toHaveBeenCalledTimes(2);
    expect(items.length).toBe(101);
    expect(items[0].Id).toBe(500);
    expect(items[0].Value as any).toBe(500);
    expect(items[100].Text).toBe('Second page');
  });

  it('does not request data without a tenant', async () => {
    Object.defineProperty(service, 'loggedInUser', { value: null });
    await expectAsync(firstValueFrom(service.getEntityLookupOptions('assets'))).toBeRejected();
    expect(get).not.toHaveBeenCalled();
  });

  it('sorts picklist and lookup labels A-Z, case-insensitively', async () => {
    (service as any).picklistCache = new Map([['status', [
      { Id: 1, Value: 'z', Text: 'Zulu' },
      { Id: 2, Value: 'a10', Text: 'Alpha 10' },
      { Id: 3, Value: 'a2', Text: 'alpha 2' }
    ]]]);
    expect(service.getPicklistOptions('Status').map(item => item.Text)).toEqual(['alpha 2', 'Alpha 10', 'Zulu']);

    get.and.returnValue(of({ data: [
      { Id: 1, DisplayText: 'Zulu' },
      { Id: 2, DisplayText: 'Alpha 10' },
      { Id: 3, DisplayText: 'alpha 2' }
    ] }));
    const items = await firstValueFrom(service.getEntityLookupOptions('assets'));
    expect(items.map(item => item.Text)).toEqual(['alpha 2', 'Alpha 10', 'Zulu']);
  });

  it('preserves readable category IDs for the string-backed asset type relationship', async () => {
    get.and.callFake((url: string) => {
      const params = new URL(url, 'https://example.test').searchParams;
      expect(params.get('selectedValue')).toBe('AC00042');
      expect(params.has('selectedId')).toBeFalse();
      return of({ data: [{ Id: 42, ReferenceValue: 'AC00042', DisplayText: 'Equipment' }] });
    });
    const items = await firstValueFrom(service.getEntityLookupOptions('asset-categories', 'AC00042', {}, 'reference'));
    expect(items[0].Value).toBe('AC00042');
    expect(items[0].Id).toBe(42);
  });

  it('preserves configured sort order for credit application statuses', fakeAsync(() => {
    const form = new FormGroup({ CreditApplicationStatusId: new FormControl(0) });
    const destroyRef = { onDestroy: () => () => {} } as DestroyRef;
    const fetch = spyOn(service, 'getEntityLookupOptions').and.returnValue(of([
      { Id: 3, Value: '3', Text: 'Submitted' },
      { Id: 1, Value: '1', Text: 'Draft' }
    ]));
    const assign = jasmine.createSpy('assign');

    service.bindEntityLookup(form, 'CreditApplicationStatusId', 'credit-application-statuses', assign, fail, destroyRef);
    tick();

    expect(fetch).toHaveBeenCalledWith('credit-application-statuses', undefined, {}, 'id', true);
    expect(assign).toHaveBeenCalledWith([
      { Id: 3, Value: '3', Text: 'Submitted' },
      { Id: 1, Value: '1', Text: 'Draft' }
    ]);
  }));

  it('caches Lead master lookups for the signed-in session and reloads after invalidation', async () => {
    get.and.returnValue(of({ data: [{ Id: 1, DisplayText: 'Option' }] }));

    for (const lookupType of ['lead-sources', 'lead-statuses', 'application-users']) {
      await firstValueFrom(service.getEntityLookupOptions(lookupType));
      await firstValueFrom(service.getEntityLookupOptions(lookupType));
    }

    expect(get).toHaveBeenCalledTimes(3);

    (service as any).lookupService.invalidateLeadSources();
    await firstValueFrom(service.getEntityLookupOptions('lead-sources'));

    expect(get).toHaveBeenCalledTimes(4);
  });

  it('invalidates affected cached lookups after a shared CRUD resource write', async () => {
    get.and.returnValue(of({ data: [{ Id: 1, DisplayText: 'Option' }] }));

    await firstValueFrom(service.getEntityLookupOptions('asset-makes'));
    await firstValueFrom(service.getEntityLookupOptions('asset-makes'));
    expect(get).toHaveBeenCalledTimes(1);

    resourceChanges.next('/api/AssetMakes');
    await firstValueFrom(service.getEntityLookupOptions('asset-makes'));
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('caches qualified party lookups and reloads them when their profile changes', async () => {
    get.and.returnValue(of({ data: [{ Id: 1, DisplayText: 'Qualified party' }] }));

    await firstValueFrom(service.getEntityLookupOptions('supplier-parties'));
    await firstValueFrom(service.getEntityLookupOptions('supplier-parties'));
    expect(get).toHaveBeenCalledTimes(1);

    resourceChanges.next('/api/SupplierProfiles');
    await firstValueFrom(service.getEntityLookupOptions('supplier-parties'));

    expect(get).toHaveBeenCalledTimes(2);
  });

  it('hydrates edits, cancels stale parent requests, survives errors, and unsubscribes on destruction', fakeAsync(() => {
    const form = new FormGroup({ AssetId: new FormControl<number | null>(null), LeaseContractId: new FormControl(0), Notes: new FormControl('') });
    const requests: Subject<ISelectItem[]>[] = [];
    const fetch = spyOn(service, 'getEntityLookupOptions').and.callFake(() => {
      const result = new Subject<ISelectItem[]>(); requests.push(result); return result;
    });
    let destroy: () => void = () => {};
    const destroyRef = { onDestroy: (callback: () => void) => { destroy = callback; return () => {}; } } as DestroyRef;
    const assign = jasmine.createSpy('assign'), error = jasmine.createSpy('error');
    service.bindEntityLookup(form, 'AssetId', 'assets', assign, error, destroyRef, { LeaseContractId: 'LeaseContractId' });
    tick();
    form.patchValue({ AssetId: 500, LeaseContractId: 12 }); tick();
    expect(fetch.calls.mostRecent().args).toEqual(['assets', 500, { LeaseContractId: 12 }, 'id']);
    expect(requests[0].observed).toBeFalse();
    requests[1].next([{ Id: 500, Value: '500', Text: 'Inactive selected asset' }]);
    expect(form.value.AssetId).toBe(500);
    form.patchValue({ Notes: 'Unrelated edit' }); tick();
    expect(fetch).toHaveBeenCalledTimes(2);
    form.patchValue({ LeaseContractId: 13 }); tick();
    expect(requests[1].observed).toBeFalse();
    requests[2].error('Lookup unavailable');
    expect(error).toHaveBeenCalledWith('Lookup unavailable');
    expect(form.value.AssetId).toBe(500);
    form.patchValue({ LeaseContractId: 14 }); tick();
    requests[3].next([{ Id: 501, Value: '501', Text: 'Another contract asset' }]); tick();
    expect(form.value.AssetId).toBeNull();
    destroy();
    expect(requests[requests.length - 1].observed).toBeFalse();
    const count = fetch.calls.count();
    form.patchValue({ LeaseContractId: 15 }); tick();
    expect(fetch.calls.count()).toBe(count);
  }));
});
