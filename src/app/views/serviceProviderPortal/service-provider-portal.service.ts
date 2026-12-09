import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, tap } from 'rxjs';
import { BaseService } from '@/shared/IBaseService';

export interface ServiceProviderPortalDashboard {
    PartyIds: number[];
    IsAdministrator: boolean;
    NewWorkOrderCount: number;
    PendingEstimateApprovalCount: number;
    WorkInProgressCount: number;
    PendingCompletionVerificationCount: number;
    CompletedWorkOrderCount: number;
    SubmittedInvoiceCount: number;
}

export interface ServiceProviderWorkOrder {
    Id: number;
    WorkOrderNo: string;
    WorkOrderStatusCode: string;
    CurrencyCode?: string;
    AssetName: string;
    MaintenanceTypeName: string;
    ExpectedCompletionAt?: string;
    Description?: string;
}

export interface ServiceProviderWorkOrderDetail extends ServiceProviderWorkOrder {
    CurrencyCode: string;
    PlannedStartAt?: string;
    ServiceProviderAcknowledgedAt?: string;
    EstimateApprovalStatus?: string;
    ActualStartAt?: string;
    ActualEndAt?: string;
    ActualMeterReading?: number;
    MeterUomCode?: string;
    ExecutionRemarks?: string;
    SubmittedForVerificationAt?: string;
    VerifiedAt?: string;
    VerificationRemarks?: string;
    OverallProgressPercent?: number;
    ActualCost?: number;
    CostVariance?: number;
    RowVersionStr?: string;
}

export interface ServiceProviderTask {
    Id: number; TaskDescription: string; TaskCode?: string; MandatoryFlag: boolean;
    TaskStatusCode: string; CompletionPercent: number; ActualLabourHours: number;
    Remarks?: string; SkipReason?: string; RowVersionStr?: string;
}

export interface ServiceProviderActualCost {
    Id: number; LineNo: number; CostTypeCode: string; Description: string; Quantity: number;
    UnitRate: number; Amount: number; TaxAmount: number; GrossAmount: number; CurrencyCode: string;
    Remarks?: string; RowVersionStr?: string;
}

export interface ServiceProviderDocumentRequirement {
    Id: number; Code?: string; DisplayName: string; Description?: string; RequiredMode: number; MinCount: number;
    MaxCount: number; AllowedExtensionsJson?: string; MaxFileSizeBytes: number;
}

export interface ServiceProviderDocument {
    DocumentId: number; DocumentRequirementId: number; Title: string; OriginalFileName: string;
    ContentType: string; StoredSizeBytes: number; UploadedAtUtc: string; ValidationStatus: string;
}

export interface ServiceProviderEstimateLine {
    Id: number;
    LineNo: number;
    Code?: string;
    Description: string;
    Quantity: number;
    UnitRate: number;
    LineAmount: number;
    CurrencyCode: string;
}

export interface ServiceProviderWorkOrderEstimate {
    CurrentEstimateId?: number;
    CurrentVersion: number;
    EstimateStatus: string;
    LabourTotal: number;
    PartsTotal: number;
    ServicesTotal: number;
    Subtotal: number;
    EstimatedTax?: number;
    GrandTotal?: number;
    TaxStatus: string;
    TaxReason?: string;
    SubmittedOn?: string;
    SubmittedByName?: string;
    CurrencyCode: string;
    IsEditable: boolean;
}

export interface ServiceProviderTaxState {
    StateCode: string;
    DisplayName: string;
}

export interface ServiceProviderEstimateTaxContext {
    CountryCode: string;
    ServiceProviderStates: ServiceProviderTaxState[];
    CustomerStates: ServiceProviderTaxState[];
    SupplierRegistrationStateCode?: string;
    PurchasePlaceOfSupplyCode?: string;
}

export interface ServiceProviderInvoice {
    Id: number;
    WorkOrderNo: string;
    SupplierInvoiceNo: string;
    InvoiceDate: string;
    CurrencyCode: string;
    TotalAmount: number;
    Status: string;
}

export interface ServiceProviderInvoiceDraftLine {
    MaintenanceWorkOrderActualCostId?: number | null;
    LineNo: number;
    Description: string;
    CostTypeCode: string;
    Quantity: number;
    UnitRate: number;
    TaxAmount: number;
    DiscountAmount?: number;
    LineTotal: number;
}

export interface ServiceProviderInvoicePreviewItem extends ServiceProviderInvoiceDraftLine {
    PageReferences?: number[];
}

export interface ServiceProviderInvoicePreview {
    WorkOrderNo: string;
    CurrencyCode: string;
    ExtractionStatus: string;
    ReasonCode: string;
    Message: string;
    NeedsReview: boolean;
    Extracted: { WorkOrderNo?: string; SupplierName?: string; InvoiceNumber?: string; InvoiceDate?: string; TaxableAmount?: string; TaxAmount?: string; DiscountAmount?: string; GrandTotal?: string; };
    UploadedItems: ServiceProviderInvoicePreviewItem[];
    ApprovedEstimateItems: ServiceProviderInvoiceDraftLine[];
    Differences: { Description: string; ApprovedQuantity?: number; ApprovedAmount?: number; UploadedQuantity?: number; UploadedAmount?: number; QuantityDifference: number; AmountDifference: number; IsDifferent: boolean; }[];
    ExtractionErrors: string[];
}

export interface ServiceProviderInvoiceSubmission {
    MaintenanceWorkOrderId: number;
    SupplierInvoiceNo: string;
    InvoiceDate: string;
    CurrencyCode: string;
    DeclaredTaxAmount: number;
    Remarks?: string;
    Lines: ServiceProviderInvoiceDraftLine[];
}

@Injectable({ providedIn: 'root' })
export class ServiceProviderPortalService {
    private readonly endpoint: string;

    constructor(private readonly http: HttpClient, private readonly baseService: BaseService) {
        this.endpoint = `${baseService.C_APP_URL}/service-provider`;
    }

    dashboard(): Observable<ServiceProviderPortalDashboard> { return this.get<ServiceProviderPortalDashboard>('dashboard'); }
    workOrders(): Observable<ServiceProviderWorkOrder[]> { return this.get<ServiceProviderWorkOrder[]>('work-orders'); }
    workOrder(id: number): Observable<ServiceProviderWorkOrderDetail> { return this.get<ServiceProviderWorkOrderDetail>(`work-orders/${id}`); }
    estimate(id: number): Observable<ServiceProviderWorkOrderEstimate> { return this.get<ServiceProviderWorkOrderEstimate>(`work-orders/${id}/estimate`); }
    estimateTaxContext(id: number): Observable<ServiceProviderEstimateTaxContext> { return this.get<ServiceProviderEstimateTaxContext>(`work-orders/${id}/estimate-tax-context`); }
    estimateLines(id: number, type: 'labour' | 'parts' | 'services'): Observable<ServiceProviderEstimateLine[]> { return this.get<ServiceProviderEstimateLine[]>(`work-orders/${id}/${type}`); }
    acknowledgeWorkOrder(id: number): Observable<void> { return this.post<void>(`work-orders/${id}/acknowledge`, {}); }
    addEstimateLine(id: number, type: 'labour' | 'parts' | 'services', line: Partial<ServiceProviderEstimateLine>): Observable<{ id: number }> { return this.post<{ id: number }>(`work-orders/${id}/${type}`, line); }
    deleteEstimateLine(id: number, type: 'labour' | 'parts' | 'services', lineId: number): Observable<void> { return this.delete<void>(`work-orders/${id}/${type}/${lineId}`); }
    submitEstimate(id: number, taxContext?: { CountryCode?: string; SupplierRegistrationStateCode?: string; PurchasePlaceOfSupplyCode?: string }): Observable<void> { return this.post<void>(`work-orders/${id}/submit-estimate`, taxContext ? { TaxContext: taxContext } : {}); }
    reviseEstimate(id: number, reason: string): Observable<void> { return this.post<void>(`work-orders/${id}/revise-estimate`, { Reason: reason }); }
    tasks(id: number): Observable<ServiceProviderTask[]> { return this.get<ServiceProviderTask[]>(`work-orders/${id}/tasks`); }
    actualCosts(id: number): Observable<ServiceProviderActualCost[]> { return this.get<ServiceProviderActualCost[]>(`work-orders/${id}/actual-costs`); }
    startWork(id: number, body: unknown): Observable<void> { return this.post<void>(`work-orders/${id}/start`, body); }
    updateTask(id: number, taskId: number, body: unknown): Observable<void> { return this.put<void>(`work-orders/${id}/tasks/${taskId}/progress`, body); }
    addActualCost(id: number, body: unknown): Observable<{ id: number }> { return this.post<{ id: number }>(`work-orders/${id}/actual-costs`, body); }
    updateActualCost(id: number, costId: number, body: unknown): Observable<void> { return this.put<void>(`work-orders/${id}/actual-costs/${costId}`, body); }
    deleteActualCost(id: number, costId: number): Observable<void> { return this.delete<void>(`work-orders/${id}/actual-costs/${costId}`); }
    submitForVerification(id: number, body: unknown): Observable<void> { return this.post<void>(`work-orders/${id}/submit-for-verification`, body); }
    documentRequirements(id: number): Observable<ServiceProviderDocumentRequirement[]> { return this.get<ServiceProviderDocumentRequirement[]>(`work-orders/${id}/documents/requirements`); }
    documents(id: number, requirementId: number): Observable<ServiceProviderDocument[]> { return this.get<ServiceProviderDocument[]>(`work-orders/${id}/documents/${requirementId}`); }
    uploadDocument(id: number, requirementId: number, file: File): Observable<ServiceProviderDocument> { const body = new FormData(); body.append('documentRequirementId', String(requirementId)); body.append('file', file, file.name); return this.http.post<{ data: ServiceProviderDocument }>(`${this.endpoint}/work-orders/${id}/documents`, body, { headers: this.multipartHeaders() }).pipe(map(response => response.data), catchError(this.baseService.handleError)); }
    downloadDocument(id: number, documentId: number): Observable<Blob> { return this.http.get(`${this.endpoint}/work-orders/${id}/documents/${documentId}/download`, { headers: this.baseService.getHeaders(), responseType: 'blob' }).pipe(catchError(this.baseService.handleError)); }
    invoices(): Observable<ServiceProviderInvoice[]> { return this.get<ServiceProviderInvoice[]>('invoices'); }
    invoiceDraftLines(workOrderId: number): Observable<ServiceProviderInvoiceDraftLine[]> { return this.get<ServiceProviderInvoiceDraftLine[]>(`work-orders/${workOrderId}/invoice-draft-lines`); }
    previewInvoice(workOrderId: number, file: File): Observable<ServiceProviderInvoicePreview> { const body = new FormData(); body.append('file', file, file.name); return this.http.post<{ data: ServiceProviderInvoicePreview }>(`${this.endpoint}/work-orders/${workOrderId}/invoice-preview`, body, { headers: this.multipartHeaders() }).pipe(map(response => response.data), catchError(this.baseService.handleError)); }
    createInvoice(invoice: ServiceProviderInvoiceSubmission): Observable<{ id: number }> { return this.post<{ id: number }>('invoices', invoice); }
    invoiceDocumentRequirements(invoiceId: number): Observable<ServiceProviderDocumentRequirement[]> { return this.get<ServiceProviderDocumentRequirement[]>(`invoices/${invoiceId}/documents/requirements`); }
    uploadInvoiceDocument(invoiceId: number, requirementId: number, file: File): Observable<ServiceProviderDocument> { const body = new FormData(); body.append('documentRequirementId', String(requirementId)); body.append('file', file, file.name); return this.http.post<{ data: ServiceProviderDocument }>(`${this.endpoint}/invoices/${invoiceId}/documents`, body, { headers: this.multipartHeaders() }).pipe(map(response => response.data), catchError(this.baseService.handleError)); }
    submitInvoice(invoiceId: number): Observable<void> { return this.post<void>(`invoices/${invoiceId}/submit`, {}); }

    private get<T>(path: string): Observable<T> {
        return this.http.get<{ data: T }>(`${this.endpoint}/${path}`, { headers: this.baseService.getHeaders() }).pipe(
            tap(response => this.baseService.onTapData(response)),
            map(response => response.data),
            catchError(this.baseService.handleError)
        );
    }

    private post<T>(path: string, body: unknown): Observable<T> {
        return this.http.post<{ data: T }>(`${this.endpoint}/${path}`, body, { headers: this.baseService.getHeaders() }).pipe(
            tap(response => this.baseService.onTapData(response)),
            map(response => response?.data),
            catchError(this.baseService.handleError)
        );
    }

    private put<T>(path: string, body: unknown): Observable<T> { return this.http.put<{ data: T }>(`${this.endpoint}/${path}`, body, { headers: this.baseService.getHeaders() }).pipe(map(response => response?.data), catchError(this.baseService.handleError)); }
    private delete<T>(path: string): Observable<T> { return this.http.delete<{ data: T }>(`${this.endpoint}/${path}`, { headers: this.baseService.getHeaders() }).pipe(map(response => response?.data), catchError(this.baseService.handleError)); }
    private multipartHeaders(): HttpHeaders { return new HttpHeaders({ Authorization: `Bearer ${localStorage.getItem('jwt')}`, 'X-Timezone': this.baseService.timeZoneId || 'UTC' }); }
}
