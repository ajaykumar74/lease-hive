import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { finalize } from 'rxjs';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { PermissionService } from '@/shared/security/permission.service';
import { CertificateValidationResult, DigitalSigningProfile, DigitalSigningProfileSaveRequest } from './digital-signing-profile.models';
import { DigitalSigningProfileService } from './digital-signing-profile.service';

@Component({
    selector: 'app-digital-signing-profile',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, CheckboxModule, DropdownModule, InputTextModule, TableModule, TextareaModule],
    templateUrl: './digital-signing-profile.component.html',
    styleUrl: './digital-signing-profile.component.scss'
})
export class DigitalSigningProfileComponent implements OnInit {
    private readonly lookupDestroyRef = inject(DestroyRef);
    readonly form: FormGroup;
    profiles: DigitalSigningProfile[] = [];
    selected: DigitalSigningProfile | null = null;
    organisationOptions: ISelectItem[] = [];
    editorOpen = false;
    loading = false;
    busy = false;
    search = '';
    status = '';
    expiry = '';
    error = '';
    message = '';
    validation: CertificateValidationResult | null = null;
    constructor(
        fb: FormBuilder,
        private readonly service: DigitalSigningProfileService,
        private readonly permissions: PermissionService,
        private readonly loggedInUserService: LoggedInUserService
    ) {
        this.form = fb.group({
            OrganisationId: [null, [Validators.required, Validators.min(1)]],
            ProfileCode: ['', [Validators.required, Validators.maxLength(20)]],
            ProfileName: ['', [Validators.required, Validators.maxLength(100)]],
            Description: [null, Validators.maxLength(1000)],
            ProviderCode: ['CERTIFICATE_PDF', Validators.required],
            CredentialReference: ['', [Validators.required, Validators.maxLength(250)]],
            IsDemo: [false],
            IsDefault: [false],
            RecordStatus: ['Active', Validators.required]
        });
    }
    get canCreate(): boolean {
        return this.permissions.hasPermission('documents.signingprofile.create');
    }
    get canEdit(): boolean {
        return this.permissions.hasPermission('documents.signingprofile.edit');
    }
    get filtered(): DigitalSigningProfile[] {
        const query = this.search.trim().toLowerCase();
        const now = new Date();
        const soon = new Date(now);
        soon.setDate(now.getDate() + 30);
        return this.profiles.filter(
            (p) =>
                (!query || `${p.ProfileCode} ${p.ProfileName} ${p.CertificateSubject}`.toLowerCase().includes(query)) &&
                (!this.status || p.RecordStatus === this.status) &&
                (!this.expiry || (this.expiry === 'expired' ? new Date(p.CertificateValidTo) <= now : new Date(p.CertificateValidTo) <= soon && new Date(p.CertificateValidTo) > now))
        );
    }
    ngOnInit(): void {
        this.load();
        this.loggedInUserService.bindEntityLookup(
            this.form,
            'OrganisationId',
            'organisations',
            (options) => (this.organisationOptions = options),
            (error) => (this.error = this.errorText(error)),
            this.lookupDestroyRef
        );
    }
    load(): void {
        this.loading = true;
        this.service
            .list()
            .pipe(finalize(() => (this.loading = false)))
            .subscribe({ next: (data) => (this.profiles = data), error: (error) => (this.error = this.errorText(error)) });
    }
    clear(): void {
        this.search = '';
        this.status = '';
        this.expiry = '';
    }
    create(): void {
        this.selected = null;
        this.validation = null;
        this.error = '';
        this.message = '';
        this.editorOpen = true;
        this.form.reset({ ProviderCode: 'CERTIFICATE_PDF', IsDemo: false, IsDefault: false, RecordStatus: 'Active' });
    }
    open(profile: DigitalSigningProfile): void {
        this.selected = profile;
        this.validation = null;
        this.editorOpen = true;
        this.form.reset({
            OrganisationId: profile.OrganisationId,
            ProfileCode: profile.ProfileCode,
            ProfileName: profile.ProfileName,
            Description: profile.Description,
            ProviderCode: profile.ProviderCode,
            CredentialReference: profile.CredentialReference,
            IsDemo: profile.IsDemo,
            IsDefault: profile.IsDefault,
            RecordStatus: profile.RecordStatus
        });
    }
    back(): void {
        if (!this.busy) {
            this.editorOpen = false;
            this.selected = null;
            this.validation = null;
            this.error = '';
            this.message = '';
        }
    }
    save(): void {
        if (this.form.invalid || this.busy || (this.selected ? !this.canEdit : !this.canCreate)) {
            this.form.markAllAsTouched();
            return;
        }
        this.busy = true;
        const request = this.form.getRawValue() as DigitalSigningProfileSaveRequest;
        const operation = this.selected ? this.service.update(this.selected.Id, request) : this.service.create(request);
        operation.pipe(finalize(() => (this.busy = false))).subscribe({
            next: (item) => {
                this.upsert(item);
                this.open(item);
                this.message = 'Signing profile saved.';
            },
            error: (error) => (this.error = this.errorText(error))
        });
    }
    validate(): void {
        if (!this.selected || this.busy) return;
        this.busy = true;
        this.service
            .validate(this.selected.Id)
            .pipe(finalize(() => (this.busy = false)))
            .subscribe({
                next: (result) => {
                    this.validation = result;
                    this.message = result.IsValid ? 'Certificate is valid.' : 'Certificate validation needs attention.';
                },
                error: (error) => (this.error = this.errorText(error))
            });
    }
    testSign(): void {
        if (!this.selected || this.busy) return;
        this.busy = true;
        this.service
            .testSign(this.selected.Id)
            .pipe(finalize(() => (this.busy = false)))
            .subscribe({
                next: (blob) => {
                    const url = URL.createObjectURL(blob);
                    window.open(url, '_blank', 'noopener');
                    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
                },
                error: (error) => (this.error = this.errorText(error))
            });
    }
    certificateStatus(profile: DigitalSigningProfile): string {
        const now = new Date();
        const to = new Date(profile.CertificateValidTo);
        const from = new Date(profile.CertificateValidFrom);
        if (to <= now) return 'Expired';
        if (from > now) return 'Not Yet Valid';
        const soon = new Date(now);
        soon.setDate(now.getDate() + 30);
        return to <= soon ? 'Expiring Soon' : 'Valid';
    }
    isInvalid(field: string): boolean {
        const control = this.form.get(field);
        return !!control && control.invalid && (control.touched || control.dirty);
    }
    private upsert(profile: DigitalSigningProfile): void {
        const index = this.profiles.findIndex((item) => item.Id === profile.Id);
        this.profiles = index < 0 ? [profile, ...this.profiles] : this.profiles.map((item) => (item.Id === profile.Id ? profile : item));
    }
    private errorText(error: unknown): string {
        return typeof error === 'string' ? error : 'Signing profile action could not be completed.';
    }
}
