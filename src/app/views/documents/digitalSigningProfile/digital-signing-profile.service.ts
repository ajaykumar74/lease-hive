import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { CertificateValidationResult, DigitalSigningProfile, DigitalSigningProfileSaveRequest } from './digital-signing-profile.models';

@Injectable({ providedIn: 'root' })
export class DigitalSigningProfileService {
    private readonly url: string;
    constructor(private readonly http: HttpClient, private readonly base: BaseService) { this.url = `${base.C_APP_URL}/digital-signing-profiles`; }
    list(organisationId?: number): Observable<DigitalSigningProfile[]> {
        const suffix = organisationId ? `?organisationId=${encodeURIComponent(organisationId)}` : '';
        return this.data<DigitalSigningProfile[]>(this.http.get<{ data: DigitalSigningProfile[] }>(this.url + suffix, { headers: this.headers }));
    }
    get(id: number): Observable<DigitalSigningProfile> { return this.data<DigitalSigningProfile>(this.http.get<{ data: DigitalSigningProfile }>(`${this.url}/${id}`, { headers: this.headers })); }
    create(request: DigitalSigningProfileSaveRequest): Observable<DigitalSigningProfile> { return this.data<DigitalSigningProfile>(this.http.post<{ data: DigitalSigningProfile }>(this.url, request, { headers: this.headers })); }
    update(id: number, request: DigitalSigningProfileSaveRequest): Observable<DigitalSigningProfile> { return this.data<DigitalSigningProfile>(this.http.put<{ data: DigitalSigningProfile }>(`${this.url}/${id}`, request, { headers: this.headers })); }
    validate(id: number): Observable<CertificateValidationResult> { return this.data<CertificateValidationResult>(this.http.post<{ data: CertificateValidationResult }>(`${this.url}/${id}/validate`, {}, { headers: this.headers })); }
    testSign(id: number): Observable<Blob> { return this.http.post(`${this.url}/${id}/test-sign`, {}, { headers: this.headers, responseType: 'blob' }).pipe(catchError(error => this.error(error))); }
    private get headers(): HttpHeaders { return this.base.getHeaders(); }
    private data<T>(request: Observable<{ data: T }>): Observable<T> { return request.pipe(map(value => value.data), catchError(error => this.error(error))); }
    private error(error: HttpErrorResponse): Observable<never> { return throwError(() => (error.error as { Message?: string })?.Message || 'Signing profile action could not be completed.'); }
}
