import { Injectable } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';
import { PermissionService } from '@/shared/security/permission.service';

export interface CustomerPortalAssetUserContext {
    Id: number;
    DisplayName: string;
}

/**
 * The selected asset user is an API scope, not a browser-side data filter.
 * A null value deliberately represents the administrator's organisation-wide
 * "All users" scope.
 */
@Injectable({ providedIn: 'root' })
export class CustomerPortalUserContextService {
    private readonly selectedSubject = new BehaviorSubject<number | null>(null);
    readonly selectedAssetUserId$ = this.selectedSubject.asObservable().pipe(distinctUntilChanged());
    readonly selectionChanged$ = this.selectedAssetUserId$.pipe(map(() => undefined));
    private users: CustomerPortalAssetUserContext[] = [];

    constructor(private readonly permissions: PermissionService) {
        this.permissions.securityContext$.subscribe(context => {
            if (context?.customerPortalAccessType === 'AssetUser' && context.assetUserId) {
                this.selectedSubject.next(context.assetUserId);
            } else if (context?.customerPortalAccessType === 'CustomerAdmin') {
                this.selectedSubject.next(null);
            }
        });
    }

    get selectedAssetUserId(): number | null { return this.selectedSubject.value; }
    get isCustomerAdmin(): boolean { return this.permissions.getSecurityContext()?.customerPortalAccessType === 'CustomerAdmin'; }
    get isAssetUser(): boolean { return this.permissions.getSecurityContext()?.customerPortalAccessType === 'AssetUser'; }
    get selectedUserLabel(): string {
        if (!this.selectedAssetUserId) return 'All Users';
        return this.users.find(user => user.Id === this.selectedAssetUserId)?.DisplayName || 'Selected Asset User';
    }

    setAvailableUsers(users: CustomerPortalAssetUserContext[]): void {
        this.users = users || [];
        if (this.isAssetUser) {
            const ownId = this.permissions.getSecurityContext()?.assetUserId || 0;
            this.selectedSubject.next(ownId || null);
        } else if (this.selectedAssetUserId && !this.users.some(user => user.Id === this.selectedAssetUserId)) {
            this.selectedSubject.next(null);
        }
    }

    select(assetUserId: number | null): void {
        if (!this.isCustomerAdmin) return;
        const normalized = Number(assetUserId) || null;
        if (normalized && !this.users.some(user => user.Id === normalized)) return;
        this.selectedSubject.next(normalized);
    }

    contextQuery(): string {
        return this.selectedAssetUserId ? `assetUserId=${encodeURIComponent(String(this.selectedAssetUserId))}` : '';
    }
}
