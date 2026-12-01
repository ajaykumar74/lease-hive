export interface DocumentTemplate {
    Id: number;
    TenantId: number;
    IsSystemTemplate: boolean;
    DocumentTemplateId: string;
    TemplateCode: string;
    TemplateName: string;
    TemplateTypeCode: string;
    AssetCategoryId: number | null;
    AssetCategoryName: string | null;
    DocumentId: number;
    DocumentVersionId: number;
    DocumentVersionNumber: number;
    OriginalFileName: string;
    UploadedAtUtc: string | null;
    IsDefault: boolean;
    EffectiveFrom: string;
    EffectiveTo: string | null;
    RecordStatus: 'Active' | 'Inactive';
    IsDigitalSignatureRequired: boolean;
    DigitalSigningProfileId: number | null;
    IsVisibleSignature: boolean;
    SignaturePositionCode: string | null;
    SignatureReason: string | null;
    IsVerificationQrRequired: boolean;
    VerificationQrPositionCode: string | null;
}

export interface DocumentTemplateSaveRequest {
    TemplateCode: string;
    TemplateName: string;
    TemplateTypeCode: string;
    AssetCategoryId: number | null;
    IsDefault: boolean;
    EffectiveFrom: string;
    EffectiveTo: string | null;
    RecordStatus: 'Active' | 'Inactive';
    IsDigitalSignatureRequired: boolean;
    DigitalSigningProfileId: number | null;
    IsVisibleSignature: boolean;
    SignaturePositionCode: string | null;
    SignatureReason: string | null;
    IsVerificationQrRequired: boolean;
    VerificationQrPositionCode: string | null;
}

export interface DocumentTemplateOption {
    Id: number;
    Code: string;
    Name: string;
}

export interface DocumentTemplateOptions {
    TemplateTypeCodes: string[];
    AssetCategories: DocumentTemplateOption[];
    SigningProfiles: DocumentSigningProfileOption[];
}

export interface DocumentSigningProfileOption {
    Id: number;
    OrganisationId: number;
    Code: string;
    Name: string;
    IsDemo: boolean;
    ValidTo: string;
    CertificateStatus: string;
}

export interface DocumentTemplateValidationResult {
    IsValid: boolean;
    Variables: string[];
    MissingVariables: string[];
    UnsupportedTokens: string[];
    StructuralErrors: string[];
}
