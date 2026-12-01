import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface PublicDocumentVerification {
    IssuingOrganisationName: string;
    DocumentType: string;
    DocumentNumber: string;
    DocumentVersion: number;
    IssuedDateTime?: string;
    AuthenticationStatus: 'VALID' | 'SUPERSEDED' | 'REVOKED' | 'NOT_FOUND';
    IsDigitallySigned: boolean;
    SignedDateTime?: string;
    CertificateSubject?: string;
    CertificateTrustStatus?: string;
    IsDemo: boolean;
    VerificationReference: string;
}

export interface HashComparison { Result: 'MATCH' | 'MISMATCH' | 'NOT_AVAILABLE'; AuthenticationStatus: string; }

@Injectable({ providedIn: 'root' })
export class PublicDocumentVerificationService {
    private readonly url = `${environment.vlootApiUrl}/api/public/document-verification`;
    constructor(private readonly http: HttpClient) {}

    get(token: string) { return this.http.get<PublicDocumentVerification>(`${this.url}/${encodeURIComponent(token)}`); }
    compareHash(token: string, documentHash: string) {
        return this.http.post<HashComparison>(`${this.url}/${encodeURIComponent(token)}/compare-hash`, { documentHash });
    }
}
