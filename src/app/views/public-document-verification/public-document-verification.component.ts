import { CommonModule, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { PublicDocumentVerification, PublicDocumentVerificationService, HashComparison } from './public-document-verification.service';

@Component({
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './public-document-verification.component.html',
    styleUrl: './public-document-verification.component.scss'
})
export class PublicDocumentVerificationComponent {
    private readonly route = inject(ActivatedRoute);
    private readonly service = inject(PublicDocumentVerificationService);
    private readonly destroyRef = inject(DestroyRef);
    private token = '';
    verification: PublicDocumentVerification = { IssuingOrganisationName: '', DocumentType: '', DocumentNumber: '', DocumentVersion: 0, AuthenticationStatus: 'NOT_FOUND', IsDigitallySigned: false, IsDemo: false, VerificationReference: '' };
    loading = true;
    hashResult?: HashComparison;
    hashError = '';
    readonly maxFileSize = 25 * 1024 * 1024;

    constructor() {
        this.route.paramMap.pipe(
            switchMap(params => {
                this.token = params.get('token') ?? '';
                return this.service.get(this.token).pipe(catchError(() => of(this.notFound())));
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(result => { this.verification = result; this.loading = false; this.hashResult = undefined; this.hashError = ''; });
    }

    get statusClass(): string { return `status-${this.verification.AuthenticationStatus.toLowerCase()}`; }
    get statusText(): string {
        return ({ VALID: 'Document reference is active', SUPERSEDED: 'Document has been superseded', REVOKED: 'Document authentication has been revoked', NOT_FOUND: 'Document reference was not found' } as const)[this.verification.AuthenticationStatus];
    }

    async verifyFile(event: Event): Promise<void> {
        const file = (event.target as HTMLInputElement).files?.[0];
        this.hashResult = undefined; this.hashError = '';
        if (!file) return;
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { this.hashError = 'Select a PDF file.'; return; }
        if (file.size > this.maxFileSize) { this.hashError = 'Select a PDF smaller than 25 MB.'; return; }
        try {
            const hashBuffer = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
            const hash = Array.from(new Uint8Array(hashBuffer)).map(value => value.toString(16).padStart(2, '0')).join('');
            this.service.compareHash(this.token, hash).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: result => this.hashResult = result,
                error: () => this.hashError = 'The file hash could not be verified. Please try again.'
            });
        } catch { this.hashError = 'This browser could not calculate the PDF hash.'; }
    }

    private notFound(): PublicDocumentVerification {
        return { IssuingOrganisationName: '', DocumentType: '', DocumentNumber: '', DocumentVersion: 0, AuthenticationStatus: 'NOT_FOUND', IsDigitallySigned: false, IsDemo: false, VerificationReference: '' };
    }
}
