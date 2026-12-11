import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';
import { CustomerPortalAssetUserContext, CustomerPortalUserContextService } from './customer-portal-user-context.service';

export interface CustomerPortalDashboard {
    ActiveContractCount: number;
    LeasedAssetCount: number;
    OpenInvoiceCount: number;
    OpenDebitNoteCount: number;
    OutstandingBalance: number;
    DebitNoteOutstandingBalance: number;
    OutstandingDocumentRequirementCount: number;
    CurrencyCode: string;
}

export interface CustomerPortalContract {
    ContractId: number;
    ContractNo: string;
    ContractTitle: string;
    Status: string;
    ContractDate?: string;
    CommencementDate?: string;
    MaturityDate?: string;
    CurrencyCode: string;
    AssetCount: number;
    ExternalReference?: string;
    CustomerName?: string;
    TenureMonths?: number;
    RentalAmount?: number;
    BillingFrequency?: string;
    DepositAmount?: number;
    DownPaymentAmount?: number;
    ApplicableTaxAmount?: number;
    HasIssuedAgreement?: boolean;
    IssuedAgreementFileName?: string;
    ExecutionStatus?: string;
    CustomerSignatureStatus?: string;
    SignatureRequestSentOnUtc?: string;
    IsCustomerActionPending?: boolean;
    CustomerActionMessage?: string;
    Assets?: CustomerPortalContractAsset[];
    Charges?: CustomerPortalContractCharge[];
    PaymentSchedule?: CustomerPortalPaymentScheduleItem[];
}

export interface CustomerPortalContractAsset {
    ContractAssetId: number;
    Description: string;
    AssetCategory: string;
    AssetType: string;
    Quantity: number;
    AllocationStatus: string;
}

export interface CustomerPortalContractCharge {
    ChargeType: string;
    Description: string;
    Amount: number;
    TaxAmount: number;
    Frequency: string;
    DueEvent: string;
}

export interface CustomerPortalPaymentScheduleItem {
    InstallmentNo: number;
    DueDate: string;
    RentalAmount: number;
    TaxAmount: number;
    ChargeAmount: number;
    TotalDueAmount: number;
}

export interface CustomerPortalAsset {
    AssetId: number;
    ContractId: number;
    ContractNo: string;
    AssetNo: string;
    AssetCategory: string;
    AssetType: string;
    Make: string;
    Model: string;
    AssetReference: string;
    AllocationStatus: string;
    CustodianName: string;
    LeaseCommencementDate?: string;
    LeaseMaturityDate?: string;
    LeaseType: string;
    EffectiveFrom?: string;
    EffectiveTo?: string;
}
export interface CustomerCatalogueItem { Id:number; CatalogueCode:string; CatalogueName:string; Description?:string; AssetCategoryName?:string; AssetTypeName?:string; AssetMakeName?:string; AssetModelName?:string; VariantName?:string; FulfilmentMode:string; LeadTimeDays?:number; Prices:Array<{PriceTypeCode:string;PriceAmount:number;CurrencyCode:string}>; EligibleLeaseTypes:Array<{LeaseTypeCode:string;MinTenureMonths:number;MaxTenureMonths:number}>; LeaseOptions:Array<{OptionCode:string;OptionName:string;Description?:string;IsRequired:boolean;IsCustomerSelectable:boolean}>; }

export interface CustomerPortalInvoice {
    InvoiceId: number;
    CustomerPartyId: number;
    ContractId: number;
    ContractNo: string;
    InvoiceNo: string;
    Status: string;
    InvoiceDate: string;
    DueDate: string;
    CurrencyCode: string;
    GrossAmount: number;
    OutstandingAmount: number;
    HasIssuedPdf: boolean;
    PaymentStatus: string;
    CanPay: boolean;
}
export interface CustomerPortalDebitNote {
    DebitNoteId: number; DebitNoteNo: string; NoteDate: string; CustomerPartyId: number; AssetId?: number; AssetUserId?: number;
    AssetReference: string; AssetUserName: string; SourceReference: string; Description: string; CurrencyCode: string;
    TaxableAmount: number; TaxAmount: number; GrossAmount: number; PaidAmount: number; OutstandingAmount: number;
    SettlementStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'; CanPay: boolean;
}

export interface CustomerPortalPaymentTransaction { Id:number; PartyId:number; CustomerInvoiceId:number; Amount:number; CurrencyCode:string; PaymentMethod:string; GatewayTransactionId?:string; Status:string; PaymentReceiptId?:number; AttemptedAtUtc:string; }
export interface CustomerPortalPaymentHistory { TransactionId:number; TransactionReference:string; InvoiceId:number; InvoiceNo:string; AttemptedAtUtc:string; Amount:number; CurrencyCode:string; PaymentMethod:string; Status:string; PaymentReceiptId?:number; }

export interface CustomerPortalQuote {
    QuoteId: number;
    QuoteNumber: string;
    VersionNo: string;
    StatusCode: string;
    StatusName: string;
    QuoteDate: string;
    ValidUntil: string;
    CurrencyCode: string;
    RequestedTermMonths: number;
    BillingFrequency: string;
    TotalAmount: number;
    SecurityDepositAmount: number;
    HasIssuedPdf: boolean;
    CanRespond: boolean;
    DecisionCode?: string;
    DecisionDateTime?: string;
    DecisionRemarks?: string;
}

export interface CustomerPortalQuoteDecisionResult {
    QuoteId: number;
    StatusCode: string;
    StatusName: string;
    DecisionDateTime: string;
}

export interface CustomerPortalDocumentOwner {
    OwnerType: string;
    OwnerId: number;
    PartyId: number;
    OwnerLabel: string;
    OwnerCategory: string;
}

export interface CustomerPortalDocumentRequirement {
    Id: number;
    Code: string;
    DisplayName: string;
    Description: string;
    CustomerPortalAccess: 'Internal' | 'View' | 'Upload';
    ValidationMode: 'None' | 'Automatic' | 'ManualReview';
    RequiredMode: number;
    MinCount: number;
    MaxCount: number;
    DocumentCount: number;
    CanUpload: boolean;
}

export interface CustomerPortalDocument {
    DocumentId: number;
    LinkId: number;
    DocumentRequirementId: number;
    Title: string;
    OriginalFileName: string;
    ContentType: string;
    StoredSizeBytes: number;
    UploadedAtUtc: string;
    ValidationStatus: string;
    ValidationMessage: string;
}

export interface CustomerPortalSupportParty { Id: number; Name: string; }
export interface CustomerPortalSupportContact { Name: string; Email: string; Role: string; ReceivesEscalations: boolean; }
export interface CustomerPortalSupportLookupItem { Id: number; DisplayText: string; }
export interface CustomerPortalSupportPicklistItem { Value: string; Text: string; }
export interface CustomerPortalSupportTicketLookups {
    PartyLocations: CustomerPortalSupportLookupItem[];
    CustomerProfiles: CustomerPortalSupportLookupItem[];
    LeaseContracts: CustomerPortalSupportLookupItem[];
    Assets: CustomerPortalSupportLookupItem[];
    AssetUsers: CustomerPortalSupportLookupItem[];
    PartyContacts: CustomerPortalSupportLookupItem[];
}
export interface CustomerPortalSupportTicketPicklists {
    TicketTypes: CustomerPortalSupportPicklistItem[];
    Categories: CustomerPortalSupportPicklistItem[];
    Priorities: CustomerPortalSupportPicklistItem[];
}
export interface CustomerPortalSupportMessage { Id: number; SenderName: string; SenderTypeCode: string; Message: string; IsInternalNote: boolean; CreatedDateTime: string; }
export interface CustomerPortalSupportTicket {
    Id: number; TicketId: string; PartyId: number; PartyName: string; CategoryCode: string; TicketTypeCode: string; PriorityCode: string; StatusCode: string;
    Subject: string; RequesterName: string; AssignedToName: string; RaisedAtUtc: string; LastActivityAtUtc: string;
    PartyLocationName?: string; CustomerProfileName?: string; ContractNo?: string; AssetNo?: string; ResolutionSummary?: string;
    Description?: string; Messages?: CustomerPortalSupportMessage[];
}
export interface CustomerPortalSupportAttachmentRequirement {
    Id: number; Code: string; DisplayName: string; Description: string;
    DocumentTypeCode: string; DocumentTypeName: string; MaxCount: number;
    MaxFileSizeBytes: number; CustomerPortalAccess: 'Internal' | 'View' | 'Upload';
    ValidationMode: 'None' | 'Automatic' | 'ManualReview';
}
export interface CustomerPortalSupportAttachment {
    LinkId: number; DocumentId: number; DocumentRequirementId: number; Title: string;
    OriginalFileName: string; ContentType: string; StoredSizeBytes: number; UploadedAtUtc: string;
    DocumentTypeCode: string; DocumentTypeName: string; ValidationStatus?: string; ValidationMessage?: string;
}
export interface CustomerPortalSupportTicketAttachments {
    Requirements: CustomerPortalSupportAttachmentRequirement[];
    Documents: CustomerPortalSupportAttachment[];
}
export interface CustomerPortalMaintenanceLookup { Id: number; DisplayText: string; }
export interface CustomerPortalMaintenanceRequest {
    Id: number; MaintenanceRequestNo: string; AssetId: number; AssetDisplayName: string; AssetUserId: number; AssetUserDisplayName: string;
    MaintenanceTypeId: number; MaintenanceTypeDisplayName: string; Subject: string; ProblemDescription: string; PriorityCode: string;
    RequestedAt: string; PreferredDate?: string; PreferredTimeSlot: string; PreferredServiceMode: string; UsageReading?: number; Remarks?: string;
    StatusCode: string; ConfirmedScheduledAt?: string; ProposedScheduledAt?: string; RescheduleReason?: string; CustomerPartyId: number;
    ServiceProviderDisplayName?: string; WorkOrderId?: number; WorkOrderNo?: string; WorkOrderStatusCode?: string;
}
export interface CustomerPortalMaintenanceProgress { Code:string; Title:string; OccurredAt?:string; IsComplete:boolean; Details:string; }
export interface CustomerPortalAssetServiceHistory { WorkOrderId:number; MaintenanceRequestId:number; WorkOrderNo:string; MaintenanceRequestNo:string; AssetDisplayName:string; MaintenanceTypeDisplayName:string; ServiceDate?:string; ServiceProviderDisplayName:string; CompletionSummary:string; }
export interface CustomerPortalMaintenanceAttachmentRequirement { Id: number; DisplayName: string; CustomerPortalAccess: 'Internal'|'View'|'Upload'; }
export interface CustomerPortalMaintenanceAttachment { DocumentId: number; DocumentRequirementId: number; Title: string; OriginalFileName: string; StoredSizeBytes: number; UploadedAtUtc: string; }
export interface CustomerPortalMaintenanceAttachments { Requirements: CustomerPortalMaintenanceAttachmentRequirement[]; Documents: CustomerPortalMaintenanceAttachment[]; }

@Injectable({ providedIn: 'root' })
export class CustomerPortalWorkspaceService {
    private readonly endpoint: string;

    constructor(private readonly http: HttpClient, private readonly baseService: BaseService, private readonly userContext: CustomerPortalUserContextService) {
        this.endpoint = `${this.baseService.C_APP_URL}/customer-portal`;
    }

    assetUsers(): Observable<CustomerPortalAssetUserContext[]> { return this.get<CustomerPortalAssetUserContext[]>('asset-users'); }

    dashboard(): Observable<CustomerPortalDashboard> { return this.get<CustomerPortalDashboard>('dashboard'); }
    contracts(): Observable<CustomerPortalContract[]> { return this.get<CustomerPortalContract[]>('contracts'); }
    contract(id: number): Observable<CustomerPortalContract> { return this.get<CustomerPortalContract>(`contracts/${id}`); }
    contractAgreement(id: number): Observable<Blob> {
        return this.http.get(this.url(`contracts/${id}/agreement`), {
            headers: this.baseService.getHeaders(), responseType: 'blob'
        }).pipe(catchError(this.baseService.handleError));
    }
    assets(): Observable<CustomerPortalAsset[]> { return this.get<CustomerPortalAsset[]>('assets'); }
    catalogue(): Observable<CustomerCatalogueItem[]> { return this.get<CustomerCatalogueItem[]>('catalogue'); }
    invoices(): Observable<CustomerPortalInvoice[]> { return this.get<CustomerPortalInvoice[]>('invoices'); }
    debitNotes(): Observable<CustomerPortalDebitNote[]> { return this.get<CustomerPortalDebitNote[]>('debit-notes'); }
    debitNotePdf(debitNoteId: number): Observable<Blob> { return this.http.get(this.url(`debit-notes/${debitNoteId}/pdf`), { headers: this.baseService.getHeaders(), responseType: 'blob' }).pipe(catchError(this.baseService.handleError)); }
    initiatePayment(input: { InvoiceId:number; DebitNoteId?:number; Amount:number; PaymentMethod:string }): Observable<CustomerPortalPaymentTransaction> { return this.post<CustomerPortalPaymentTransaction>('payments', input); }
    completePayment(id: number, outcome: 'SUCCESS'|'FAILED'|'CANCELLED'): Observable<CustomerPortalPaymentTransaction> { return this.post<CustomerPortalPaymentTransaction>(`payments/${id}/complete`, { Outcome: outcome }); }
    paymentHistory(): Observable<CustomerPortalPaymentHistory[]> { return this.get<CustomerPortalPaymentHistory[]>('payments/history'); }
    invoicePdf(customerInvoiceId: number): Observable<Blob> {
        return this.http.get(this.url(`invoices/${customerInvoiceId}/pdf`), {
            headers: this.baseService.getHeaders(),
            responseType: 'blob'
        }).pipe(catchError(this.baseService.handleError));
    }
    quotes(): Observable<CustomerPortalQuote[]> { return this.get<CustomerPortalQuote[]>('quotes'); }
    quotePdf(quoteId: number): Observable<Blob> {
        return this.http.get(this.url(`quotes/${quoteId}/pdf`), {
            headers: this.baseService.getHeaders(),
            responseType: 'blob'
        }).pipe(catchError(this.baseService.handleError));
    }
    decideQuote(quoteId: number, decisionCode: 'ACCEPTED' | 'REJECTED', remarks: string): Observable<CustomerPortalQuoteDecisionResult> {
        return this.http.post<{ data: CustomerPortalQuoteDecisionResult }>(this.url(`quotes/${quoteId}/decision`), {
            DecisionCode: decisionCode,
            Remarks: remarks
        }, { headers: this.baseService.getHeaders() }).pipe(
            map(response => response.data),
            // Keep the API's error detail for the decision panel rather than
            // reducing a 403 or 400 to the shared service's generic message.
            catchError(error => throwError(() => error))
        );
    }
    supportParties(): Observable<CustomerPortalSupportParty[]> { return this.get<CustomerPortalSupportParty[]>('support/parties'); }
    supportContacts(): Observable<CustomerPortalSupportContact[]> { return this.get<CustomerPortalSupportContact[]>('support/contacts'); }
    supportTicketLookups(partyId: number, assetId?: number | null): Observable<CustomerPortalSupportTicketLookups> {
        const params = new URLSearchParams({ partyId: String(partyId) });
        if (assetId && assetId > 0) params.set('assetId', String(assetId));
        return this.get<CustomerPortalSupportTicketLookups>(`support/ticket-lookups?${params}`);
    }
    supportTicketPicklists(): Observable<CustomerPortalSupportTicketPicklists> { return this.get<CustomerPortalSupportTicketPicklists>('support/ticket-picklists'); }
    supportTicketAttachmentRequirements(): Observable<CustomerPortalSupportAttachmentRequirement[]> {
        return this.get<CustomerPortalSupportAttachmentRequirement[]>('support/ticket-attachment-requirements');
    }
    supportTickets(): Observable<CustomerPortalSupportTicket[]> { return this.get<{ Records: CustomerPortalSupportTicket[] }>('support/tickets').pipe(map(result => result?.Records || [])); }
    supportTicket(id: number): Observable<CustomerPortalSupportTicket> { return this.get<CustomerPortalSupportTicket>(`support/tickets/${id}`); }
    createSupportTicket(payload: any): Observable<CustomerPortalSupportTicket> { return this.post<CustomerPortalSupportTicket>('support/tickets', payload); }
    postSupportMessage(id: number, message: string): Observable<CustomerPortalSupportMessage> { return this.post<CustomerPortalSupportMessage>(`support/tickets/${id}/messages`, { Message: message, IsInternalNote: false }); }
    supportTicketAttachments(id: number): Observable<CustomerPortalSupportTicketAttachments> {
        return this.get<CustomerPortalSupportTicketAttachments>(`support/tickets/${id}/attachments`);
    }
    uploadSupportTicketAttachment(id: number, documentRequirementId: number, file: File, title?: string): Observable<CustomerPortalSupportAttachment> {
        const form = new FormData();
        form.append('file', file, file.name);
        form.append('documentRequirementId', String(documentRequirementId));
        form.append('title', title || file.name.replace(/\.[^/.]+$/, ''));
        return this.http.post<{ data: CustomerPortalSupportAttachment }>(this.url(`support/tickets/${id}/attachments`), form, {
            headers: this.baseService.getHeaders().delete('Content-Type')
        }).pipe(map(response => response.data), catchError(this.baseService.handleError));
    }
    downloadSupportTicketAttachment(id: number, documentId: number): Observable<Blob> {
        return this.http.get(this.url(`support/tickets/${id}/attachments/${documentId}/download`), {
            headers: this.baseService.getHeaders(),
            responseType: 'blob'
        }).pipe(catchError(this.baseService.handleError));
    }
    maintenanceAssets(): Observable<CustomerPortalMaintenanceLookup[]> { return this.get<CustomerPortalMaintenanceLookup[]>('maintenance/assets'); }
    maintenanceTypes(): Observable<CustomerPortalMaintenanceLookup[]> { return this.get<CustomerPortalMaintenanceLookup[]>('maintenance/types'); }
    maintenanceRequests(): Observable<CustomerPortalMaintenanceRequest[]> { return this.get<CustomerPortalMaintenanceRequest[]>('maintenance/requests'); }
    maintenanceRequest(id: number): Observable<CustomerPortalMaintenanceRequest> { return this.get<CustomerPortalMaintenanceRequest>(`maintenance/requests/${id}`); }
    maintenanceProgress(id: number): Observable<CustomerPortalMaintenanceProgress[]> { return this.get<CustomerPortalMaintenanceProgress[]>(`maintenance/requests/${id}/progress`); }
    createMaintenanceRequest(payload: unknown): Observable<{ Id: number; MaintenanceRequestNo: string }> { return this.post<{ Id: number; MaintenanceRequestNo: string }>('maintenance/requests', payload); }
    cancelMaintenanceRequest(id: number): Observable<void> {
        return this.http.post<void>(this.url(`maintenance/requests/${id}/cancel`), {}, { headers: this.baseService.getHeaders() }).pipe(catchError(this.baseService.handleError));
    }
    maintenanceAttachments(id: number): Observable<CustomerPortalMaintenanceAttachments> { return this.get<CustomerPortalMaintenanceAttachments>(`maintenance/requests/${id}/attachments`); }
    uploadMaintenanceAttachment(id: number, documentRequirementId: number, file: File): Observable<CustomerPortalMaintenanceAttachment> {
        const form = new FormData(); form.append('file', file, file.name); form.append('documentRequirementId', String(documentRequirementId)); form.append('title', file.name.replace(/\.[^/.]+$/, ''));
        return this.http.post<{ data: CustomerPortalMaintenanceAttachment }>(this.url(`maintenance/requests/${id}/attachments`), form, { headers: this.baseService.getHeaders().delete('Content-Type') }).pipe(map(response => response.data), catchError(this.baseService.handleError));
    }
    downloadMaintenanceAttachment(id: number, documentId: number): Observable<Blob> {
        return this.http.get(this.url(`maintenance/requests/${id}/attachments/${documentId}/download`), { headers: this.baseService.getHeaders(), responseType: 'blob' }).pipe(catchError(this.baseService.handleError));
    }
    assetServiceHistory(assetId: number): Observable<CustomerPortalAssetServiceHistory[]> { return this.get<CustomerPortalAssetServiceHistory[]>(`maintenance/assets/${assetId}/service-history`); }
    serviceHistoryAttachments(assetId: number, workOrderId: number): Observable<CustomerPortalMaintenanceAttachments> { return this.get<CustomerPortalMaintenanceAttachments>(`maintenance/assets/${assetId}/service-history/${workOrderId}/attachments`); }
    downloadServiceHistoryAttachment(assetId: number, workOrderId: number, documentId: number): Observable<Blob> {
        return this.http.get(this.url(`maintenance/assets/${assetId}/service-history/${workOrderId}/attachments/${documentId}/download`), { headers: this.baseService.getHeaders(), responseType: 'blob' }).pipe(catchError(this.baseService.handleError));
    }
    documentOwners(): Observable<CustomerPortalDocumentOwner[]> { return this.get<CustomerPortalDocumentOwner[]>('documents/owners'); }
    documentRequirements(owner: CustomerPortalDocumentOwner): Observable<CustomerPortalDocumentRequirement[]> {
        return this.get<CustomerPortalDocumentRequirement[]>(`documents/${encodeURIComponent(owner.OwnerType)}/${owner.OwnerId}/requirements`);
    }
    documents(owner: CustomerPortalDocumentOwner, requirementId: number): Observable<CustomerPortalDocument[]> {
        return this.get<{ Documents: CustomerPortalDocument[] }>(`documents/${encodeURIComponent(owner.OwnerType)}/${owner.OwnerId}?documentRequirementId=${requirementId}`)
            .pipe(map(result => result?.Documents || []));
    }
    upload(owner: CustomerPortalDocumentOwner, requirementId: number, file: File, title?: string): Observable<CustomerPortalDocument> {
        const form = new FormData();
        form.append('file', file, file.name);
        form.append('documentRequirementId', String(requirementId));
        form.append('title', title || file.name.replace(/\.[^/.]+$/, ''));
        return this.http.post<any>(this.url(`documents/${encodeURIComponent(owner.OwnerType)}/${owner.OwnerId}`), form, {
            headers: this.baseService.getHeaders().delete('Content-Type')
        }).pipe(map(response => response.data), catchError(this.baseService.handleError));
    }
    download(owner: CustomerPortalDocumentOwner, documentId: number): Observable<Blob> {
        return this.http.get(this.url(`documents/${encodeURIComponent(owner.OwnerType)}/${owner.OwnerId}/${documentId}/download`), {
            headers: this.baseService.getHeaders(),
            responseType: 'blob'
        }).pipe(catchError(this.baseService.handleError));
    }

    private get<T>(path: string): Observable<T> {
        return this.http.get<{ data: T }>(this.url(path), { headers: this.baseService.getHeaders() }).pipe(
            map(response => response.data),
            catchError(this.baseService.handleError)
        );
    }
    private post<T>(path: string, body: unknown): Observable<T> {
        return this.http.post<{ data: T }>(this.url(path), body, { headers: this.baseService.getHeaders() }).pipe(map(response => response.data), catchError(this.baseService.handleError));
    }

    private url(path: string): string {
        const query = this.userContext.contextQuery();
        return `${this.endpoint}/${path}${query ? (path.includes('?') ? '&' : '?') + query : ''}`;
    }
}
