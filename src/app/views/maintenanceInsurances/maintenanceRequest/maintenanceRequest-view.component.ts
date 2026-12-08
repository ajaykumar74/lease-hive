import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';


import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component';
import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';

import { LoggedInUserService } from '@/shared/LoggedInUserService'
import { MaintenanceRequestService } from './maintenanceRequest.service';
import { IMaintenanceRequest } from './maintenanceRequest';
import { ISelectItem } from '@/shared/ISelectItem';

@Component({
    templateUrl: './maintenanceRequest-view.component.html', 
standalone: false,
    providers: [MessageService],
    styles: [`.request-workflow-actions{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:.65rem;margin:0 0 1rem}.request-details-card{padding:1.35rem;border:1px solid var(--surface-border);border-radius:14px;background:var(--surface-card);box-shadow:0 4px 14px rgb(15 23 42 / 4%)}.provider-assignment-card{display:flex;justify-content:space-between;align-items:center;gap:1.25rem;margin-top:.5rem;padding:1rem 1.1rem;border:1px solid var(--primary-200,var(--surface-border));border-radius:12px;background:var(--surface-50)}.provider-assignment-copy{display:flex;flex-direction:column;gap:.2rem}.provider-assignment-eyebrow{color:var(--text-color-secondary);font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}.provider-assignment-copy strong{font-size:1rem}.provider-assignment-copy small{color:var(--text-color-secondary)}.provider-assignment-controls{display:flex;align-items:center;justify-content:flex-end;gap:.65rem;min-width:min(100%,32rem)}.provider-assignment-controls .p-dropdown{min-width:16rem;flex:1}.appointment-card{margin-top:.75rem}.appointment-controls{display:grid;grid-template-columns:minmax(14rem,1fr) minmax(14rem,1fr) auto;align-items:center;gap:.65rem;min-width:min(100%,48rem)}.appointment-controls .p-calendar,.appointment-controls input{width:100%}.appointment-actions{display:flex;justify-content:flex-end;gap:.65rem;white-space:nowrap}@media(max-width:1050px){.appointment-controls{grid-template-columns:repeat(2,minmax(0,1fr))}.appointment-actions{grid-column:1 / -1}}@media(max-width:700px){.request-workflow-actions{justify-content:stretch}.request-workflow-actions .p-button{flex:1}.provider-assignment-card{align-items:stretch;flex-direction:column}.provider-assignment-controls{align-items:stretch;flex-direction:column;min-width:0}.provider-assignment-controls .p-dropdown{min-width:0}.provider-assignment-controls .p-button{width:100%}.appointment-controls{display:flex;flex-direction:column;align-items:stretch;min-width:0}.appointment-actions{display:flex;flex-direction:column}.appointment-actions .p-button{width:100%}}`]
})
export class MaintenanceRequestViewComponent implements OnInit {
    selectedId: number;
    isLoading: boolean = false;
    isApproving: boolean = false;
    isSavingWorkflow: boolean = false;
    providerOptions: ISelectItem[] = [];
    selectedProviderId?: number;
    appointmentAt?: Date;
    appointmentReason = '';
    permission = { CanCreate: true } as IPermission;
    maintenanceRequest: IMaintenanceRequest = {} as IMaintenanceRequest;
    Caption: string = 'Loading...';
    

    constructor( 
        private router: Router,
        private activatedRouter: ActivatedRoute,
        private maintenanceRequestService: MaintenanceRequestService, 
        private _location: Location,
        private loggedInUserService: LoggedInUserService
    ) {

    }

    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent; 

       

    ngOnInit(): void { 
        this.selectedId = this.activatedRouter.snapshot.params['id'];
        this.loggedInUserService.getEntityLookupOptions('service-provider-parties').subscribe({ next: options => this.providerOptions = options, error: () => this.providerOptions = [] });
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.loadUI();
        }, 1000);
    }

    loadUI(): void {
        this.isLoading = true;
        this.spinner.show();
        this.maintenanceRequestService.getById(this.selectedId).subscribe({
            next: data => {
                this.maintenanceRequest = data.data;
                this.permission = data.permission; 
                this.populateUI(this.maintenanceRequest);
            },
            error: err => { },
            complete: () => { this.spinner.hide(); this.isLoading = false; }
        });
    }

    populateUI(obj: IMaintenanceRequest): void { 
        this.Caption = "MaintenanceRequest Details #" + obj.Id;
    }

    get canApprove(): boolean {
        const status = String(this.maintenanceRequest?.StatusCode || '').toUpperCase();
        return ['ACTIVE', 'OPEN', 'TRIAGED'].includes(status);
    }

    get canAssignProvider(): boolean {
        const providerId = Number(this.selectedProviderId);
        return !this.isSavingWorkflow && Number.isInteger(providerId) && providerId > 0;
    }

    approve(): void {
        if (!this.canApprove || this.isApproving) return;

        this.isApproving = true;
        this.maintenanceRequestService.approve(this.selectedId).subscribe({
            next: () => {
                this.messageService.showSuccess('Maintenance request approved.');
                this.loadUI();
            },
            error: err => {
                this.isApproving = false;
                this.messageService.showError(err);
            },
            complete: () => this.isApproving = false
        });
    }

    reject(): void {
        const reason = window.prompt('Reason for rejecting this maintenance request:');
        if (!reason?.trim()) return;
        this.isSavingWorkflow = true;
        this.maintenanceRequestService.reject(this.selectedId, reason.trim()).subscribe({ next: () => { this.messageService.showSuccess('Maintenance request rejected.'); this.loadUI(); }, error: err => { this.isSavingWorkflow = false; this.messageService.showError(err); }, complete: () => this.isSavingWorkflow = false });
    }

    confirmSchedule(): void {
        if (!this.appointmentAt) return;
        this.saveSchedule({ confirmedScheduledAt: this.appointmentAt.toISOString() }, 'Appointment confirmed.');
    }

    proposeSchedule(): void {
        if (!this.appointmentAt) return;
        const reason = this.appointmentReason.trim();
        if (!reason) { this.messageService.showError('Enter a reason before proposing an appointment.'); return; }
        this.saveSchedule({ proposedScheduledAt: this.appointmentAt.toISOString(), reason }, 'Appointment proposed.');
    }

    assignProvider(): void {
        const providerId = Number(this.selectedProviderId);
        if (!Number.isInteger(providerId) || providerId <= 0) return;
        const instructions = window.prompt('Service instructions (optional):') || undefined;
        this.isSavingWorkflow = true;
        this.maintenanceRequestService.assignProvider(this.selectedId, { serviceProviderPartyId: providerId, serviceLocationId: this.maintenanceRequest.LocationId, serviceInstructions: instructions }).subscribe({ next: () => { this.messageService.showSuccess('Service provider assigned.'); this.loadUI(); }, error: err => { this.isSavingWorkflow = false; this.messageService.showError(err); }, complete: () => this.isSavingWorkflow = false });
    }

    private saveSchedule(schedule: { confirmedScheduledAt?: string; proposedScheduledAt?: string; reason?: string }, success: string): void {
        this.isSavingWorkflow = true;
        this.maintenanceRequestService.setSchedule(this.selectedId, schedule).subscribe({ next: () => { this.appointmentReason = ''; this.messageService.showSuccess(success); this.loadUI(); }, error: err => { this.isSavingWorkflow = false; this.messageService.showError(err); }, complete: () => this.isSavingWorkflow = false });
    }

    onOptionItemClicked(key: string): void {
        if (key == "Create") {
            this.router.navigate(['/maintenance-insurance/maintenance/requests/create']);
        }        
        else if (key == "Refresh") {
            this.loadUI();
        }
    }

    createWorkOrder(): void {
        this.router.navigate(['/maintenance-insurance/maintenance/work-orders/create'], { queryParams: { requestId: this.selectedId } });
    }

     

    

}

