import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, startWith, switchMap } from 'rxjs';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { ISelectItem } from '@/shared/ISelectItem';
import { CustomerPortalInvitationService } from './customer-portal-invitation.service';

/** Tenant-admin form for granting party-scoped customer, supplier, or service-provider portal access. */
@Component({
    selector: 'app-customer-portal-invitation',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './customer-portal-invitation.component.html',
    styleUrls: ['./customer-portal-invitation.component.css']
})
export class CustomerPortalInvitationComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    partyOptions: ISelectItem[] = [];
    contactOptions: ISelectItem[] = [];
    assetUserOptions: ISelectItem[] = [];
    submitting = false;
    message = '';
    error = '';

    readonly form = new FormGroup({
        PortalType: new FormControl<'Customer' | 'Supplier' | 'ServiceProvider'>('Customer', { nonNullable: true }),
        PartyId: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
        PartyContactId: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
        PortalRole: new FormControl<'CUSTOMER_PORTAL_ADMIN' | 'CUSTOMER_PORTAL_USER' | 'SUPPLIER_PORTAL_ADMIN' | 'SUPPLIER_PORTAL_USER' | 'SERVICE_PROVIDER_PORTAL_ADMIN' | 'SERVICE_PROVIDER_PORTAL_USER'>('CUSTOMER_PORTAL_ADMIN', { nonNullable: true }),
        PartyLocationId: new FormControl<number | null>(null),
        CustomerDepartmentId: new FormControl<number | null>(null),
        AssetUserId: new FormControl<number | null>(null)
    });

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly loggedInUserService: LoggedInUserService,
        private readonly invitationService: CustomerPortalInvitationService
    ) {}

    ngOnInit(): void {
        const partyId = Number(this.route.snapshot.queryParamMap.get('partyId'));
        const requestedPortalType = this.route.snapshot.queryParamMap.get('portalType') || this.route.snapshot.data['portalType'];
        if (requestedPortalType === 'ServiceProvider') {
            this.form.controls.PortalType.setValue('ServiceProvider', { emitEvent: false });
        }
        this.form.controls.PortalType.valueChanges.pipe(
            startWith(this.form.controls.PortalType.value),
            switchMap(portalType => {
                this.form.controls.PartyId.setValue(null, { emitEvent: false });
                this.form.controls.PartyContactId.setValue(null, { emitEvent: false });
                this.contactOptions = [];
                this.assetUserOptions = [];
                this.partyOptions = [];
                this.form.controls.PortalRole.setValue(this.defaultRole(portalType), { emitEvent: false });
                return this.loggedInUserService.getEntityLookupOptions(
                    portalType === 'Customer'
                        ? 'customer-parties'
                        : portalType === 'ServiceProvider'
                            ? 'service-provider-parties'
                            : 'supplier-parties'
                );
            }),
            catchError(() => {
                this.error = 'Unable to load parties for the selected portal type.';
                return of([]);
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(options => {
            this.partyOptions = options;
            if (partyId > 0 && this.form.controls.PortalType.value === 'Customer') {
                this.form.controls.PartyId.setValue(partyId);
            }
        });

        this.form.controls.PartyId.valueChanges.pipe(
            startWith(this.form.controls.PartyId.value),
            switchMap(value => {
                this.form.controls.PartyContactId.setValue(null, { emitEvent: false });
                this.contactOptions = [];
                this.assetUserOptions = [];
                const selectedPartyId = Number(value);
                return selectedPartyId > 0
                    ? this.loggedInUserService.getEntityLookupOptions('party-contacts', undefined, { PartyId: selectedPartyId })
                    : of([]);
            }),
            catchError(() => {
                this.error = 'Unable to load contacts for this party.';
                return of([]);
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(options => this.contactOptions = options);

        this.form.controls.PartyId.valueChanges.pipe(
            startWith(this.form.controls.PartyId.value),
            switchMap(value => Number(value) > 0 && this.form.controls.PortalType.value === 'Customer'
                ? this.loggedInUserService.getEntityLookupOptions('asset-users', undefined, { PartyId: Number(value) })
                : of([])),
            catchError(() => of([])),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(options => this.assetUserOptions = options);

        this.form.controls.PortalRole.valueChanges.pipe(
            startWith(this.form.controls.PortalRole.value),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(() => {
            const control = this.form.controls.AssetUserId;
            if (this.requiresAssetUser) {
                control.setValidators([Validators.required, Validators.min(1)]);
            } else {
                control.clearValidators();
                control.setValue(null, { emitEvent: false });
            }
            control.updateValueAndValidity({ emitEvent: false });
        });
    }

    submit(): void {
        this.message = '';
        this.error = '';
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting = true;
        const value = this.form.getRawValue();
        this.invitationService.send({
            PortalType: value.PortalType,
            PartyId: Number(value.PartyId),
            PartyContactId: Number(value.PartyContactId),
            PortalRole: value.PortalRole,
            PartyLocationId: Number(value.PartyLocationId) || 0,
            CustomerDepartmentId: Number(value.CustomerDepartmentId) || 0,
            AssetUserId: Number(value.AssetUserId) || 0
        }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: response => {
                this.message = response?.Message || 'Invitation created. The contact will receive an activation email.';
                this.form.reset({
                    PortalType: value.PortalType,
                    PartyId: value.PartyId,
                    PartyContactId: null,
                    PortalRole: this.defaultRole(value.PortalType),
                    PartyLocationId: null,
                    CustomerDepartmentId: null,
                    AssetUserId: null
                });
            },
            error: error => this.error = error?.error?.Errors?.join(' ') || error?.error?.errors?.join(' ') || 'The invitation could not be sent.',
            complete: () => this.submitting = false
        });
    }

    get isSupplierPortal(): boolean {
        return this.form.controls.PortalType.value === 'Supplier';
    }

    get isServiceProviderPortal(): boolean {
        return this.form.controls.PortalType.value === 'ServiceProvider';
    }

    get portalLabel(): string {
        return this.isServiceProviderPortal ? 'service provider' : this.isSupplierPortal ? 'supplier' : 'customer';
    }

    get requiresAssetUser(): boolean {
        return this.form.controls.PortalType.value === 'Customer' &&
            this.form.controls.PortalRole.value === 'CUSTOMER_PORTAL_USER';
    }

    private defaultRole(portalType: 'Customer' | 'Supplier' | 'ServiceProvider'):
        'CUSTOMER_PORTAL_ADMIN' | 'SUPPLIER_PORTAL_ADMIN' | 'SERVICE_PROVIDER_PORTAL_ADMIN' {
        return portalType === 'ServiceProvider'
            ? 'SERVICE_PROVIDER_PORTAL_ADMIN'
            : portalType === 'Supplier'
                ? 'SUPPLIER_PORTAL_ADMIN'
                : 'CUSTOMER_PORTAL_ADMIN';
    }

    cancel(): void {
        const partyId = Number(this.form.controls.PartyId.value);
        this.router.navigate(partyId > 0 ? ['/business/parties/view', partyId] : ['/business/parties']);
    }
}
