import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { finalize } from 'rxjs';


import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component';
import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';

import { LoggedInUserService } from '@/shared/LoggedInUserService'
import { MaintenanceWorkOrderService } from './maintenanceWorkOrder.service';
import { IMaintenanceWorkOrder } from './maintenanceWorkOrder';

type WorkOrderTab = 'overview' | 'execution' | 'tasks' | 'labour' | 'parts' | 'services' | 'estimate' | 'actualCosts' | 'invoicePayments' | 'verification' | 'documents' | 'history';

@Component({
    templateUrl: './maintenanceWorkOrder-view.component.html', 
standalone: false,
    providers: [MessageService],
    styles: [`.work-order-hero{margin-top:1.25rem;padding:1.5rem;border:1px solid var(--surface-border);border-radius:16px;background:linear-gradient(135deg,var(--surface-card),var(--surface-100));box-shadow:0 8px 24px rgb(15 23 42 / 5%)}.work-order-hero-top{display:flex;justify-content:space-between;gap:1.5rem;align-items:flex-start}.work-order-eyebrow,.invoice-section-eyebrow{margin:0 0 .35rem;color:var(--text-color-secondary);font-size:.74rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase}.work-order-hero h1{margin:0;font-size:1.7rem}.work-order-context{margin:.5rem 0 0;color:var(--text-color-secondary)}.work-order-statuses{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:flex-end}.work-order-chip{display:inline-flex;align-items:center;padding:.45rem .7rem;border-radius:999px;background:var(--surface-200);color:var(--text-color);font-size:.78rem;font-weight:700}.work-order-chip.pending{background:#fef3c7;color:#92400e}.work-order-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-top:1.35rem}.summary-card{padding:1rem 1.1rem;border:1px solid var(--surface-border);border-radius:12px;background:var(--surface-card)}.summary-card span{display:block;color:var(--text-color-secondary);font-size:.8rem}.summary-card strong{display:block;margin-top:.35rem;font-size:1.1rem}.summary-card small{display:block;margin-top:.2rem;color:var(--text-color-secondary)}.work-order-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:1.25rem 0}.work-order-tabs .work-order-tab{border-color:var(--surface-border);background:var(--surface-card);color:var(--text-color-secondary);box-shadow:none}.work-order-tabs .work-order-tab.work-order-tab-active{border-color:var(--primary-color);background:var(--primary-color);color:var(--primary-color-text);box-shadow:0 5px 12px rgb(0 0 0 / 12%)}.work-order-panel{padding:1.35rem;border:1px solid var(--surface-border);border-radius:14px;background:var(--surface-card)}.estimate-summary-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.8rem}.estimate-summary-card{padding:.9rem;border-radius:10px;background:var(--surface-100)}.estimate-summary-card span{display:block;color:var(--text-color-secondary);font-size:.78rem}.estimate-summary-card strong{display:block;margin-top:.3rem}.tax-warning{display:flex;gap:.8rem;margin:1.1rem 0;padding:1rem 1.1rem;border:1px solid #fdba74;border-radius:10px;background:#fff7ed;color:#9a3412}.tax-warning i{margin-top:.15rem;font-size:1.1rem}.tax-warning strong{display:block}.tax-warning p{margin:.25rem 0 0}.tax-pending{color:#9a3412;font-weight:600}.invoice-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;margin-bottom:1.35rem}.invoice-metric-card{min-height:112px;padding:1rem 1.1rem;border:1px solid var(--surface-border);border-radius:12px;background:linear-gradient(145deg,var(--surface-card),var(--surface-50));box-shadow:0 3px 10px rgb(15 23 42 / 4%)}.invoice-metric-card>span{display:block;color:var(--text-color-secondary);font-size:.79rem;font-weight:600}.invoice-metric-card>strong{display:block;margin-top:.45rem;font-size:1.18rem}.invoice-metric-card>small{display:block;margin-top:.25rem;color:var(--text-color-secondary)}.invoice-payment-breakdown{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:.55rem}.invoice-payment-breakdown div{min-width:0}.invoice-payment-breakdown small{display:block;color:var(--text-color-secondary);font-size:.72rem}.invoice-payment-breakdown strong{display:block;margin-top:.2rem;font-size:.94rem;white-space:nowrap}.invoice-list-card,.invoice-review-card{margin-top:1.15rem;padding:1.25rem;border:1px solid var(--surface-border);border-radius:14px;background:var(--surface-card);box-shadow:0 4px 14px rgb(15 23 42 / 4%)}.invoice-list-heading,.invoice-review-header{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;margin-bottom:1rem}.invoice-list-heading h3,.invoice-review-header h3{margin:0;font-size:1.1rem}.invoice-list-heading p:not(.invoice-section-eyebrow),.invoice-review-header p{margin:.35rem 0 0;color:var(--text-color-secondary);font-size:.88rem}.invoice-count{padding:.4rem .65rem;border-radius:999px;background:var(--surface-100);color:var(--text-color-secondary);font-size:.78rem;font-weight:700;white-space:nowrap}.invoice-action-header,.invoice-action-cell{text-align:right}.invoice-action-cell .p-button{white-space:nowrap}.invoice-review-card{border-color:#fdba74}.invoice-review-banner{display:flex;gap:.75rem;margin:1rem 0;padding:.9rem 1rem;border:1px solid #fdba74;border-radius:10px;background:#fff7ed;color:#9a3412}.invoice-review-banner i{margin-top:.12rem;font-size:1.1rem}.invoice-review-banner strong{display:block}.invoice-review-banner p{margin:.2rem 0 0}.invoice-exceptions{margin:1rem 0;padding:.85rem 1rem;border-left:3px solid var(--primary-color);background:var(--surface-50)}.invoice-exceptions ul{margin:.4rem 0 0;padding-left:1.25rem}.invoice-review-form{margin-top:1.15rem}.invoice-review-form label{display:block;margin-bottom:.45rem;font-size:.88rem;font-weight:700}.invoice-review-form label small{display:block;margin-top:.2rem;color:var(--text-color-secondary);font-weight:400}.invoice-review-reason{display:block;width:100%;box-sizing:border-box;padding:.75rem;border:1px solid var(--surface-border)!important;border-radius:8px;background:var(--surface-card);resize:vertical}.invoice-review-reason:focus{border-color:var(--primary-color)!important;box-shadow:0 0 0 2px color-mix(in srgb,var(--primary-color) 16%,transparent);outline:0}.invoice-review-actions{display:flex;justify-content:flex-end;gap:.6rem;margin-top:1rem}@media(max-width:1000px){.invoice-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:700px){.work-order-hero-top,.invoice-list-heading,.invoice-review-header{flex-direction:column}.work-order-statuses{justify-content:flex-start}.work-order-summary,.estimate-summary-grid,.invoice-metrics{grid-template-columns:1fr}.invoice-payment-breakdown{grid-template-columns:repeat(3,minmax(0,1fr))}.invoice-action-header,.invoice-action-cell{text-align:left}.invoice-review-actions{justify-content:stretch}.invoice-review-actions .p-button{flex:1}}`]
})
export class MaintenanceWorkOrderViewComponent implements OnInit {
    selectedId: number;
    isLoading: boolean = false;
    permission = { CanCreate: true } as IPermission;
    maintenanceWorkOrder: IMaintenanceWorkOrder = {} as IMaintenanceWorkOrder;
    Caption: string = 'Loading...';
    tasks: any[] = [];
    newTask = { TaskDescription: '', MandatoryFlag: false, LineNo: 0 };
    activeTab: WorkOrderTab = 'overview';
    readonly tabs: { key: WorkOrderTab; label: string; icon: string }[] = [
        { key: 'overview', label: 'Overview', icon: 'pi pi-home' }, { key: 'execution', label: 'Execution', icon: 'pi pi-play' }, { key: 'tasks', label: 'Tasks', icon: 'pi pi-list-check' }, { key: 'labour', label: 'Labour', icon: 'pi pi-users' }, { key: 'parts', label: 'Parts', icon: 'pi pi-box' }, { key: 'services', label: 'Services', icon: 'pi pi-wrench' }, { key: 'estimate', label: 'Estimate & Approval', icon: 'pi pi-file-check' }, { key: 'actualCosts', label: 'Actual Costs', icon: 'pi pi-wallet' }, { key: 'invoicePayments', label: 'Invoices & Payments', icon: 'pi pi-credit-card' }, { key: 'verification', label: 'Completion Verification', icon: 'pi pi-verified' }, { key: 'documents', label: 'Documents', icon: 'pi pi-folder' }, { key: 'history', label: 'History', icon: 'pi pi-history' }
    ];
    labour: any[] = [];
    parts: any[] = [];
    services: any[] = [];
    estimate: any = {};
    estimateHistory: any[] = [];
    newLine = { LineNo: 0, Code: '', Description: '', Quantity: 1, UnitRate: 0, CurrencyCode: '', UomCode: '', ProcurementReferenceId: null };
    taxContext = { CountryCode: '', SupplierRegistrationStateCode: '', PurchasePlaceOfSupplyCode: '' };
    actualCosts: any[] = [];
    invoicePayments: any = { Invoices: [] };
    selectedInvoiceReview: any;
    selectedInvoiceId?: number;
    invoiceReviewRemarks = '';
    invoiceReviewInProgress = false;
    newActualCost = { CostTypeCode: 'LABOUR', Description: '', Quantity: 1, UnitRate: 0, CurrencyCode: '', Remarks: '' };
    execution = { ActualStartAt: '', MeterReading: null as number | null, MeterUomCode: '', ExecutionRemarks: '' };
    completion = { CompletionDate: '', MeterReading: null as number | null, MeterUomCode: '', ExecutionRemarks: '' };
    

    constructor( 
        private router: Router,
        private activatedRouter: ActivatedRoute,
        private maintenanceWorkOrderService: MaintenanceWorkOrderService, 
        private _location: Location,
        private loggedInUserService: LoggedInUserService
    ) {

    }

    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent; 

       

    ngOnInit(): void { 
        this.selectedId = this.activatedRouter.snapshot.params['id']; 
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.loadUI();
        }, 1000);
    }

    selectTab(tab: WorkOrderTab): void { this.activeTab = tab; }

    taxWarningMessage(): string {
        return this.estimate?.TaxReason || 'No effective tax rule matches the submitted place of supply and transaction. Configure a matching tax rule or return the estimate for correction.';
    }

    loadUI(): void {
        this.isLoading = true;
        this.spinner.show();
        this.maintenanceWorkOrderService.getById(this.selectedId).subscribe({
            next: data => {
                this.maintenanceWorkOrder = data.data;
                this.permission = data.permission; 
                this.populateUI(this.maintenanceWorkOrder);
                this.execution = { ActualStartAt: this.toLocalDateTime(this.maintenanceWorkOrder.ActualStartAt), MeterReading: this.maintenanceWorkOrder.ActualMeterReading ?? null, MeterUomCode: this.maintenanceWorkOrder.MeterUomCode || '', ExecutionRemarks: this.maintenanceWorkOrder.ExecutionRemarks || '' };
                this.completion = { CompletionDate: this.toLocalDateTime(this.maintenanceWorkOrder.ActualEndAt), MeterReading: this.maintenanceWorkOrder.ActualMeterReading ?? null, MeterUomCode: this.maintenanceWorkOrder.MeterUomCode || '', ExecutionRemarks: this.maintenanceWorkOrder.ExecutionRemarks || '' };
                this.loadTasks();
                this.loadEstimateWorkspace();
                this.loadActualCosts();
                this.loadInvoicePayments();
            },
            error: err => { },
            complete: () => { this.spinner.hide(); this.isLoading = false; }
        });
    }

    populateUI(obj: IMaintenanceWorkOrder): void { 
        this.Caption = "MaintenanceWorkOrder Details #" + obj.Id;
    }

    onOptionItemClicked(key: string): void {
        if (key == "Create") {
            this.router.navigate(['/maintenance-insurance/maintenance/work-orders/create']);
        }        
        else if (key == "Refresh") {
            this.loadUI();
        }
    }

    loadTasks(): void {
        if (!this.selectedId) return;
        this.maintenanceWorkOrderService.tasks(this.selectedId).subscribe({ next: data => this.tasks = data?.data || [] });
    }

    loadEstimateWorkspace(): void {
        if (!this.selectedId) return;
        this.newLine.CurrencyCode = this.maintenanceWorkOrder.CurrencyCode || '';
        this.maintenanceWorkOrderService.estimate(this.selectedId).subscribe({ next: data => this.estimate = data?.data || {}, error: err => this.messageService.showError(err) });
        this.maintenanceWorkOrderService.estimateHistory(this.selectedId).subscribe({ next: data => this.estimateHistory = data?.data || [] });
        (['labour', 'parts', 'services'] as const).forEach(type => this.maintenanceWorkOrderService.estimateLines(this.selectedId, type).subscribe({ next: data => this.setLines(type, data?.data || []) }));
    }

    setLines(type: 'labour' | 'parts' | 'services', lines: any[]): void {
        if (type === 'labour') this.labour = lines;
        if (type === 'parts') this.parts = lines;
        if (type === 'services') this.services = lines;
    }

    loadActualCosts(): void {
        if (!this.selectedId) return;
        this.newActualCost.CurrencyCode = this.maintenanceWorkOrder.CurrencyCode || '';
        this.maintenanceWorkOrderService.actualCosts(this.selectedId).subscribe({ next: data => this.actualCosts = data?.data || [], error: err => this.messageService.showError(err) });
    }

    loadInvoicePayments(): void {
        if (!this.selectedId) return;
        this.maintenanceWorkOrderService.invoicePayments(this.selectedId).subscribe({ next: data => this.invoicePayments = data?.data || { Invoices: [] }, error: err => this.messageService.showError(err) });
    }

    selectInvoiceForReview(invoice: any): void {
        if (!this.canReviewInvoice(invoice)) return;
        this.selectedInvoiceId = invoice.SupplierInvoiceId;
        this.selectedInvoiceReview = undefined;
        this.invoiceReviewRemarks = '';
        this.maintenanceWorkOrderService.invoiceReview(invoice.SupplierInvoiceId).subscribe({ next: data => this.selectedInvoiceReview = data?.data, error: err => this.messageService.showError(err) });
    }

    reviewInvoice(action: 'ACCEPT' | 'REJECT'): void {
        if (!this.selectedInvoiceId || this.invoiceReviewInProgress || !this.canReviewInvoice(this.selectedInvoiceReview)) return;
        const remarks = this.invoiceReviewRemarks.trim();
        if (action === 'REJECT' && !remarks) { this.messageService.showError('Enter a reason before rejecting the invoice.'); return; }
        this.invoiceReviewInProgress = true;
        this.maintenanceWorkOrderService.reviewInvoice(this.selectedInvoiceId, action, remarks).pipe(finalize(() => this.invoiceReviewInProgress = false)).subscribe({
            next: () => { this.messageService.showSuccess(action === 'ACCEPT' ? 'Invoice accepted and approved for payment.' : 'Invoice rejected. The provider can submit a replacement.'); this.selectedInvoiceReview = undefined; this.selectedInvoiceId = undefined; this.invoiceReviewRemarks = ''; this.loadInvoicePayments(); },
            error: err => { this.messageService.showError(err); this.loadInvoicePayments(); this.reloadSelectedInvoiceReview(); }
        });
    }

    repostInvoiceJournal(invoice: { SupplierInvoiceId?: number; InvoiceStatus?: string }): void {
        if (!invoice.SupplierInvoiceId || this.invoiceReviewInProgress || !this.canRetryInvoiceAccounting(invoice)) return;
        if (!window.confirm('Retry accounting posting for this approved invoice? Existing journals will not be duplicated.')) return;
        this.invoiceReviewInProgress = true;
        this.maintenanceWorkOrderService.retryInvoiceAccounting(invoice.SupplierInvoiceId).pipe(finalize(() => this.invoiceReviewInProgress = false)).subscribe({
            next: () => { this.messageService.showSuccess('Invoice journal posted successfully.'); this.loadInvoicePayments(); },
            error: err => { this.messageService.showError(err); this.loadInvoicePayments(); }
        });
    }

    private reloadSelectedInvoiceReview(): void {
        if (!this.selectedInvoiceId) return;
        this.maintenanceWorkOrderService.invoiceReview(this.selectedInvoiceId).subscribe({
            next: data => this.selectedInvoiceReview = data?.data,
            error: () => { }
        });
    }

    canReviewInvoice(invoice: { InvoiceStatus?: string; Status?: string } | null | undefined): boolean {
        const status = (invoice?.InvoiceStatus || invoice?.Status || '').trim().toUpperCase();
        return ['SUBMITTED', 'VALIDATED', 'NEEDS_REVIEW'].includes(status);
    }

    canRetryInvoiceAccounting(invoice: { SupplierInvoiceId?: number; InvoiceStatus?: string } | null | undefined): boolean {
        return !!invoice?.SupplierInvoiceId && (invoice.InvoiceStatus || '').trim().toUpperCase() === 'APPROVED';
    }

    viewInvoiceDocument(): void {
        if (!this.selectedInvoiceId) return;
        this.maintenanceWorkOrderService.downloadInvoiceDocument(this.selectedInvoiceId).subscribe({
            next: document => { const url = URL.createObjectURL(document); window.open(url, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(url), 60_000); },
            error: err => this.messageService.showError(err)
        });
    }

    actualTotal(): number { return this.actualCosts.reduce((total, line) => total + Number(line.Amount ?? (Number(line.Quantity || 0) * Number(line.UnitRate || 0))), 0); }
    actualTaxTotal(): number { return this.actualCosts.reduce((total, line) => total + Number(line.TaxAmount || 0), 0); }
    canCreateRecoveryDebitNote(): boolean { return !this.recoveryDebitNoteUnavailableReason(); }
    recoveryDebitNoteUnavailableReason(): string {
        if (!this.permission?.CanCreate) return 'You do not have permission to create a recovery debit note.';
        if (this.maintenanceWorkOrder.WorkOrderStatusCode !== 'COMPLETED') return 'Complete the work order before creating a recovery debit note.';
        if (!this.maintenanceWorkOrder.CustomerChargeable) return 'This work order is not marked as customer chargeable.';
        if (!this.maintenanceWorkOrder.OrganisationId || !this.maintenanceWorkOrder.CustomerPartyId) return 'Link the work order or its asset to an active customer lease contract before creating a recovery debit note.';
        if (this.actualTotal() <= 0) return 'Add an actual maintenance cost before creating a recovery debit note.';
        return '';
    }
    isInProgress(): boolean { return this.maintenanceWorkOrder.WorkOrderStatusCode === 'IN_PROGRESS'; }
    startExecution(): void {
        this.maintenanceWorkOrderService.startExecution(this.selectedId, { ...this.execution, RowVersionStr: this.maintenanceWorkOrder.RowVersionStr }).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }
    saveTaskProgress(task: any): void {
        this.maintenanceWorkOrderService.updateTaskProgress(this.selectedId, task.Id, { TaskStatusCode: task.TaskStatusCode, CompletionPercent: Number(task.CompletionPercent || 0), ActualLabourHours: Number(task.ActualLabourHours || 0), Remarks: task.Remarks, SkipReason: task.SkipReason, RowVersionStr: task.RowVersionStr }).subscribe({ next: () => { this.loadTasks(); this.loadUI(); }, error: err => this.messageService.showError(err) });
    }
    addActualCost(): void {
        this.maintenanceWorkOrderService.addActualCost(this.selectedId, { ...this.newActualCost, CurrencyCode: this.maintenanceWorkOrder.CurrencyCode || this.newActualCost.CurrencyCode }).subscribe({ next: () => { this.newActualCost = { CostTypeCode: 'LABOUR', Description: '', Quantity: 1, UnitRate: 0, CurrencyCode: this.maintenanceWorkOrder.CurrencyCode || '', Remarks: '' }; this.loadActualCosts(); this.loadUI(); }, error: err => this.messageService.showError(err) });
    }
    saveActualCost(cost: any): void { this.maintenanceWorkOrderService.updateActualCost(this.selectedId, cost.Id, cost).subscribe({ next: () => { this.loadActualCosts(); this.loadUI(); }, error: err => this.messageService.showError(err) }); }
    removeActualCost(cost: any): void { this.maintenanceWorkOrderService.removeActualCost(this.selectedId, cost.Id).subscribe({ next: () => { this.loadActualCosts(); this.loadUI(); }, error: err => this.messageService.showError(err) }); }
    submitForVerification(): void {
        this.maintenanceWorkOrderService.submitForVerification(this.selectedId, { ...this.completion, RowVersionStr: this.maintenanceWorkOrder.RowVersionStr }).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }
    verifyComplete(): void {
        const remarks = window.prompt('Verification remarks (optional)');
        this.maintenanceWorkOrderService.verifyAndComplete(this.selectedId, { Remarks: remarks || '', RowVersionStr: this.maintenanceWorkOrder.RowVersionStr }).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }

    retryCompletionAccounting(): void {
        if (!this.selectedId || this.maintenanceWorkOrder?.WorkOrderStatusCode !== 'COMPLETED') return;
        this.maintenanceWorkOrderService.retryAccounting(this.selectedId).subscribe({ next: () => this.messageService.showSuccess('Maintenance accrual is posted or was already posted.'), error: err => this.messageService.showError(err) });
    }
    returnForRework(): void {
        const remarks = window.prompt('Reason for return to rework');
        if (!remarks?.trim()) return;
        this.maintenanceWorkOrderService.returnForRework(this.selectedId, { Remarks: remarks, RowVersionStr: this.maintenanceWorkOrder.RowVersionStr }).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }

    private toLocalDateTime(value: Date | string | undefined): string {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        const offset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - offset).toISOString().slice(0, 16);
    }

    isEstimateEditable(): boolean { return !!this.estimate?.IsEditable && !!this.permission.CanUpdate; }
    lines(type: string): any[] { return type === 'labour' ? this.labour : type === 'parts' ? this.parts : this.services; }
    lineTotal(line: any): number { return Number(line.Quantity || 0) * Number(line.UnitRate || 0); }
    subtotal(type: string): number { return this.lines(type).reduce((total, line) => total + this.lineTotal(line), 0); }

    addLine(type: string): void {
        const line = { ...this.newLine, CurrencyCode: this.maintenanceWorkOrder.CurrencyCode || this.newLine.CurrencyCode };
        this.maintenanceWorkOrderService.addEstimateLine(this.selectedId, type as 'labour' | 'parts' | 'services', line).subscribe({
            next: () => { this.newLine = { LineNo: 0, Code: '', Description: '', Quantity: 1, UnitRate: 0, CurrencyCode: this.maintenanceWorkOrder.CurrencyCode || '', UomCode: '', ProcurementReferenceId: null }; this.loadEstimateWorkspace(); },
            error: err => this.messageService.showError(err)
        });
    }

    saveLine(type: string, line: any): void { this.maintenanceWorkOrderService.updateEstimateLine(this.selectedId, type as 'labour' | 'parts' | 'services', line.Id, line).subscribe({ next: () => this.loadEstimateWorkspace(), error: err => this.messageService.showError(err) }); }
    removeLine(type: string, line: any): void { this.maintenanceWorkOrderService.removeEstimateLine(this.selectedId, type as 'labour' | 'parts' | 'services', line.Id).subscribe({ next: () => this.loadEstimateWorkspace(), error: err => this.messageService.showError(err) }); }

    submitEstimate(): void {
        const body = this.taxContext.CountryCode?.trim() ? { TaxContext: this.taxContext } : {};
        this.maintenanceWorkOrderService.submitEstimate(this.selectedId, body).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }
    approveEstimate(): void { this.maintenanceWorkOrderService.approveEstimate(this.selectedId, {}).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) }); }
    decision(action: 'reject' | 'return'): void {
        const reason = window.prompt(action === 'reject' ? 'Rejection reason' : 'Revision reason');
        if (!reason?.trim()) return;
        const request = action === 'reject' ? this.maintenanceWorkOrderService.rejectEstimate(this.selectedId, { Reason: reason }) : this.maintenanceWorkOrderService.returnEstimate(this.selectedId, { Reason: reason });
        request.subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }
    reviseEstimate(): void {
        const reason = window.prompt('Reason for revision');
        if (!reason?.trim()) return;
        this.maintenanceWorkOrderService.reviseEstimate(this.selectedId, { Reason: reason }).subscribe({ next: () => this.loadUI(), error: err => this.messageService.showError(err) });
    }

    addTask(): void {
        if (!this.newTask.TaskDescription?.trim()) { this.messageService.showError('Task description is required.'); return; }
        this.maintenanceWorkOrderService.addTask(this.selectedId, this.newTask).subscribe({
            next: () => { this.newTask = { TaskDescription: '', MandatoryFlag: false, LineNo: 0 }; this.loadTasks(); },
            error: err => this.messageService.showError(err)
        });
    }

    removeTask(task: any): void {
        this.maintenanceWorkOrderService.removeTask(this.selectedId, task.Id).subscribe({ next: () => this.loadTasks(), error: err => this.messageService.showError(err) });
    }

    saveTask(task: any): void {
        this.maintenanceWorkOrderService.updateTask(this.selectedId, task.Id, task).subscribe({ next: () => this.loadTasks(), error: err => this.messageService.showError(err) });
    }

     

    

}

