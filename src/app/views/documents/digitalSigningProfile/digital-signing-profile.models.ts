export interface DigitalSigningProfile {
    Id: number; TenantId: number; OrganisationId: number; ProfileCode: string; ProfileName: string;
    Description: string | null; ProviderCode: string; CertificateSubject: string; CertificateIssuer: string;
    CertificateThumbprint: string; CertificateSerialNumber: string; CertificateValidFrom: string; CertificateValidTo: string;
    CredentialReference: string; IsDemo: boolean; IsDefault: boolean; RecordStatus: 'Active' | 'Inactive';
}

export interface DigitalSigningProfileSaveRequest {
    OrganisationId: number; ProfileCode: string; ProfileName: string; Description: string | null;
    ProviderCode: string; CredentialReference: string; IsDemo: boolean; IsDefault: boolean; RecordStatus: 'Active' | 'Inactive';
}

export interface CertificateValidationResult {
    IsValid: boolean; HasPrivateKey: boolean; IsWithinValidityPeriod: boolean; HasDigitalSignatureKeyUsage: boolean;
    CertificateSubject: string; CertificateThumbprint: string; Errors: string[];
}
