import { Component, Input, OnInit, ViewChild, DestroyRef, inject } from '@angular/core';
import { FormBuilder, FormControl,  Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common'; 
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';
import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component'; 
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { ISelectItem } from '@/shared/ISelectItem';
import { IMaintenanceWorkOrder } from './maintenanceWorkOrder';
import { MaintenanceWorkOrderService } from './maintenanceWorkOrder.service';
import { MaintenanceRequestService } from '../maintenanceRequest/maintenanceRequest.service';
import { IMaintenanceRequest } from '../maintenanceRequest/maintenanceRequest';

@Component({
  selector: 'app-maintenanceWorkOrder-create',
  standalone: false,
  templateUrl: './maintenanceWorkOrder-create.component.html' ,
   providers: [ MessageService]
})
export class MaintenanceWorkOrderCreateComponent implements OnInit {
  private readonly entityLookupDestroyRef = inject(DestroyRef);

   
  selectedId: number; 
  sourceRequestId?: number;
  sourceAssetId?: number;
  isSourceRequestLoading = false;
  private loadedSourceRequestId?: number;
  private sourceRequestLoadId = 0;
  private leaseAllocationLoadId = 0;
  isLeaseAllocationLoading = false;
  isLoading : boolean = false;
  permission = {} as IPermission;
  Caption: string = 'Loading...';
  maintenanceWorkOrder: IMaintenanceWorkOrder = null;
  assetidOptions: ISelectItem[] = [];
maintenancerequestidOptions: ISelectItem[] = [];
maintenancescheduleidOptions: ISelectItem[] = [];
leasecontractidOptions: ISelectItem[] = [];
leasecontractassetidOptions: ISelectItem[] = [];
maintenancetypeidOptions: ISelectItem[] = [];
serviceproviderpartyidOptions: ISelectItem[] = [];
servicelocationidOptions: ISelectItem[] = [];
responsibleorganisationunitidOptions: ISelectItem[] = [];
workorderstatuscodeOptions: ISelectItem[] = [];
prioritycodeOptions: ISelectItem[] = [];
insuranceclaimidOptions: ISelectItem[] = [];

  editForm: any; 
  objMaster : IMaintenanceWorkOrder = {} as IMaintenanceWorkOrder;
  
    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent;

  constructor(
	private fb: FormBuilder,
	private router: Router, 	
	private activatedRoute: ActivatedRoute,
	private _location: Location, 
	private maintenanceWorkOrderService: MaintenanceWorkOrderService,
	private maintenanceRequestService: MaintenanceRequestService,
	private loggedInUserService : LoggedInUserService
	
  ) {
  }
 

 

  
  ngOnInit(): void {
   const requestId = Number(this.activatedRoute.snapshot.queryParamMap.get('requestId'));
   this.sourceRequestId = requestId > 0 ? requestId : undefined;
   const assetId = Number(this.activatedRoute.snapshot.queryParamMap.get('assetId'));
   this.sourceAssetId = assetId > 0 ? assetId : undefined;
   this.objMaster = { ...this.maintenanceWorkOrder };

    this.editForm = this.fb.group({
     Id: new FormControl(0, []),
AssetId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
MaintenanceRequestId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
MaintenanceScheduleId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
LeaseContractId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
LeaseContractAssetId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
MaintenanceTypeId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
ServiceProviderPartyId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
ServiceLocationId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
ResponsibleOrganisationUnitId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
PriorityCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
WorkOrderStatusCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
PlannedStartAt: new FormControl(new Date(), []),
ActualStartAt: new FormControl(new Date(), []),
ActualEndAt: new FormControl(new Date(), []),
EstimateAmount: new FormControl(0, []),
ActualAmount: new FormControl(0, []),
CurrencyCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
CustomerChargeable: new FormControl(false, [Validators.required]),
InsuranceClaimId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),

    });
    this.Caption = this.sourceRequestId ? 'Create Work Order from Maintenance Request' : 'Create Work Order';
    this.loggedInUserService.bindEntityLookup(this.editForm, 'AssetId', 'assets',
      options => this.assetidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'MaintenanceRequestId', 'maintenance-requests',
      options => this.maintenancerequestidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'MaintenanceScheduleId', 'maintenance-schedules',
      options => this.maintenancescheduleidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef, {"AssetId":"AssetId"});
this.loggedInUserService.bindEntityLookup(this.editForm, 'LeaseContractId', 'lease-contracts',
      options => this.leasecontractidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'LeaseContractAssetId', 'lease-contract-assets',
      options => this.leasecontractassetidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef, {"AssetId":"AssetId","LeaseContractId":"LeaseContractId"});
this.loggedInUserService.bindEntityLookup(this.editForm, 'MaintenanceTypeId', 'maintenance-types',
      options => this.maintenancetypeidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'ServiceProviderPartyId', 'parties',
      options => this.serviceproviderpartyidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'ServiceLocationId', 'locations',
      options => this.servicelocationidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'ResponsibleOrganisationUnitId', 'organisation-units',
      options => this.responsibleorganisationunitidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.workorderstatuscodeOptions = this.loggedInUserService.getPicklistOptions('WorkOrderStatusCode');
this.prioritycodeOptions = this.loggedInUserService.getPicklistOptions('PriorityCode');
this.loggedInUserService.bindEntityLookup(this.editForm, 'InsuranceClaimId', 'insurance-claims',
      options => this.insuranceclaimidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
    this.editForm.get('MaintenanceRequestId')?.valueChanges
      .pipe(takeUntilDestroyed(this.entityLookupDestroyRef))
      .subscribe((id: number) => this.onMaintenanceRequestChanged(id));
    this.editForm.get('AssetId')?.valueChanges
      .pipe(takeUntilDestroyed(this.entityLookupDestroyRef))
      .subscribe((id: number) => this.onAssetChanged(id));

    if (this.sourceRequestId) {
      this.editForm.patchValue({ MaintenanceRequestId: this.sourceRequestId }, { emitEvent: false });
      this.editForm.get('MaintenanceRequestId')?.disable();
      this.loadMaintenanceRequest(this.sourceRequestId);
    }

    if (this.sourceAssetId) {
      this.editForm.patchValue({ AssetId: this.sourceAssetId });
      this.editForm.get('AssetId')?.disable();
      this.Caption = 'Create Work Order for Asset';
    }

  }

  onMaintenanceRequestChanged(value: number): void {
    const requestId = Number(value);
    this.sourceRequestId = Number.isInteger(requestId) && requestId > 0 ? requestId : undefined;
    this.clearRequestDerivedValues();

    if (!this.sourceRequestId) {
      ++this.sourceRequestLoadId;
      this.isSourceRequestLoading = false;
      this.loadedSourceRequestId = undefined;
      return;
    }

    this.loadMaintenanceRequest(this.sourceRequestId);
  }

  onAssetChanged(value: number): void {
    const assetId = Number(value);
    const loadId = ++this.leaseAllocationLoadId;
    this.isLeaseAllocationLoading = false;
    this.editForm.patchValue({ LeaseContractId: 0, LeaseContractAssetId: 0 }, { emitEvent: false });
    if (!Number.isInteger(assetId) || assetId <= 0) return;

    this.isLeaseAllocationLoading = true;
    this.maintenanceWorkOrderService.activeLeaseAllocation(assetId)
      .pipe(takeUntilDestroyed(this.entityLookupDestroyRef))
      .subscribe({
        next: response => {
          if (loadId !== this.leaseAllocationLoadId) return;
          const allocation = response?.data;
          if (Number(allocation?.LeaseContractId) > 0 && Number(allocation?.LeaseContractAssetId) > 0) {
            this.editForm.patchValue({
              LeaseContractId: Number(allocation.LeaseContractId),
              LeaseContractAssetId: Number(allocation.LeaseContractAssetId)
            });
          }
        },
        error: err => {
          if (loadId === this.leaseAllocationLoadId) this.messageService?.showError(err);
        },
        complete: () => {
          if (loadId === this.leaseAllocationLoadId) this.isLeaseAllocationLoading = false;
        }
      });
  }

  private loadMaintenanceRequest(requestId: number): void {
    const loadId = ++this.sourceRequestLoadId;
    this.isSourceRequestLoading = true;
    this.loadedSourceRequestId = undefined;
    this.maintenanceRequestService.getById(requestId)
      .pipe(takeUntilDestroyed(this.entityLookupDestroyRef))
      .subscribe({
        next: response => {
          if (loadId !== this.sourceRequestLoadId) {
            return;
          }
          const request = response?.data as IMaintenanceRequest;
          if (!request?.Id) {
            this.messageService?.showError('The selected maintenance request could not be found.');
            return;
          }
          this.populateFromMaintenanceRequest(request);
          this.loadedSourceRequestId = request.Id;
        },
        error: err => {
          if (loadId === this.sourceRequestLoadId) {
            this.messageService?.showError(err);
          }
        },
        complete: () => {
          if (loadId === this.sourceRequestLoadId) {
            this.isSourceRequestLoading = false;
          }
        }
      });
  }

  private populateFromMaintenanceRequest(request: IMaintenanceRequest): void {
    this.editForm.patchValue({
      AssetId: Number(request.AssetId) || 0,
      MaintenanceScheduleId: Number(request.MaintenanceScheduleId) || 0,
      MaintenanceTypeId: Number(request.MaintenanceTypeId) || 0,
      ServiceLocationId: Number(request.LocationId) || 0,
      PriorityCode: request.PriorityCode || ''
    });

    ['AssetId', 'MaintenanceScheduleId', 'MaintenanceTypeId', 'ServiceLocationId', 'PriorityCode']
      .forEach(name => this.editForm.get(name)?.disable({ emitEvent: false }));
  }

  private clearRequestDerivedValues(): void {
    ['AssetId', 'MaintenanceScheduleId', 'MaintenanceTypeId', 'ServiceLocationId', 'PriorityCode']
      .forEach(name => this.editForm.get(name)?.enable({ emitEvent: false }));
    this.editForm.patchValue({
      AssetId: 0,
      MaintenanceScheduleId: 0,
      MaintenanceTypeId: 0,
      ServiceLocationId: 0,
      PriorityCode: ''
    }, { emitEvent: false });
  }
 
 loadUI(): void {
    this.isLoading = true;    
    this.maintenanceWorkOrderService.getById(this.selectedId).subscribe({
      next: data => {
        this.maintenanceWorkOrder = data;
        this.objMaster = { ...this.maintenanceWorkOrder };
        this.populateUI(data);
      },
      error: err => {  this.messageService.showSuccess(err); },
      complete: () => { this.isLoading = false; }
    }); 
  }  


  populateUI(obj: IMaintenanceWorkOrder): void {
     this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  AssetId: obj.AssetId || 0,
MaintenanceRequestId: obj.MaintenanceRequestId || 0,
MaintenanceScheduleId: obj.MaintenanceScheduleId || 0,
LeaseContractId: obj.LeaseContractId || 0,
LeaseContractAssetId: obj.LeaseContractAssetId || 0,
MaintenanceTypeId: obj.MaintenanceTypeId || 0,
ServiceProviderPartyId: obj.ServiceProviderPartyId || 0,
ServiceLocationId: obj.ServiceLocationId || 0,
ResponsibleOrganisationUnitId: obj.ResponsibleOrganisationUnitId || 0,
PriorityCode: obj.PriorityCode || '',
WorkOrderStatusCode: obj.WorkOrderStatusCode || '',
PlannedStartAt:  obj.PlannedStartAt || new Date(),
ActualStartAt:  obj.ActualStartAt || new Date(),
ActualEndAt:  obj.ActualEndAt || new Date(),
EstimateAmount: obj.EstimateAmount || 0,
ActualAmount: obj.ActualAmount || 0,
CurrencyCode: obj.CurrencyCode || '',
CustomerChargeable:  obj.CustomerChargeable || false,
InsuranceClaimId: obj.InsuranceClaimId || 0,
 
      }
    );
  }

 
  onOptionItemClicked(key: string): void {
    if (key == "Create") {
      this.router.navigate(['/maintenanceWorkOrders/create']);
    }
    else if (key == "Save") {
      this.Save();
    }
    else if (key == "Cancel") {
      this.onCancel();
    }
    else if (key == "Refresh") {
      this.loadUI();
    }
  }

  onCancel(): void {
    this.maintenanceWorkOrder = { ...this.objMaster };
    var obj  = this.maintenanceWorkOrder;
   this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  AssetId: obj.AssetId || 0,
MaintenanceRequestId: obj.MaintenanceRequestId || 0,
MaintenanceScheduleId: obj.MaintenanceScheduleId || 0,
LeaseContractId: obj.LeaseContractId || 0,
LeaseContractAssetId: obj.LeaseContractAssetId || 0,
MaintenanceTypeId: obj.MaintenanceTypeId || 0,
ServiceProviderPartyId: obj.ServiceProviderPartyId || 0,
ServiceLocationId: obj.ServiceLocationId || 0,
ResponsibleOrganisationUnitId: obj.ResponsibleOrganisationUnitId || 0,
PriorityCode: obj.PriorityCode || '',
WorkOrderStatusCode: obj.WorkOrderStatusCode || '',
PlannedStartAt:  obj.PlannedStartAt || new Date(),
ActualStartAt:  obj.ActualStartAt || new Date(),
ActualEndAt:  obj.ActualEndAt || new Date(),
EstimateAmount: obj.EstimateAmount || 0,
ActualAmount: obj.ActualAmount || 0,
CurrencyCode: obj.CurrencyCode || '',
CustomerChargeable:  obj.CustomerChargeable || false,
InsuranceClaimId: obj.InsuranceClaimId || 0,
 
      }
    );
    this.editForm.reset(); 
  } 

  Save(): void {    
        if (this.isSourceRequestLoading) {
            this.messageService.showError('Please wait for the maintenance request details to load.');
            return;
        }
        if (this.isLeaseAllocationLoading) {
            this.messageService.showError('Please wait for the active lease contract allocation to load.');
            return;
        }
   
        if (!this.editForm.valid) {
            this.messageService.showError('One or more validation failed. Please clear error to continue...');
            return;
        }	
  
  
	const formValues  = this.editForm.getRawValue();
	var createdObj = { 
      TenantId: this.loggedInUserService.loggedInUser.Tenant.Id,
      Id: this.objMaster.Id,
      RowVersionStr : this.objMaster.RowVersionStr,
     AssetId: formValues.AssetId || 0,
MaintenanceRequestId: formValues.MaintenanceRequestId || 0,
MaintenanceScheduleId: formValues.MaintenanceScheduleId || 0,
LeaseContractId: formValues.LeaseContractId || 0,
LeaseContractAssetId: formValues.LeaseContractAssetId || 0,
MaintenanceTypeId: formValues.MaintenanceTypeId || 0,
ServiceProviderPartyId: formValues.ServiceProviderPartyId || 0,
ServiceLocationId: formValues.ServiceLocationId || 0,
ResponsibleOrganisationUnitId: formValues.ResponsibleOrganisationUnitId || 0,
PriorityCode: formValues.PriorityCode || null,
WorkOrderStatusCode: formValues.WorkOrderStatusCode || null,
PlannedStartAt: formValues.PlannedStartAt || null,
ActualStartAt: formValues.ActualStartAt || null,
ActualEndAt: formValues.ActualEndAt || null,
EstimateAmount: formValues.EstimateAmount || 0,
ActualAmount: formValues.ActualAmount || 0,
CurrencyCode: formValues.CurrencyCode || null,
CustomerChargeable: formValues.CustomerChargeable || false,
InsuranceClaimId: formValues.InsuranceClaimId || 0,
RecordStatus: 'Active',

    } as IMaintenanceWorkOrder ; 
	
	  const requestId = Number(formValues.MaintenanceRequestId);
	  if (Number.isInteger(requestId) && requestId > 0 && this.loadedSourceRequestId !== requestId) {
      this.messageService.showError('The selected maintenance request details could not be loaded.');
      return;
    }
	  this.spinner.show(); 
	  const saveRequest = Number.isInteger(requestId) && requestId > 0
      ? this.maintenanceWorkOrderService.createFromRequest(requestId, createdObj)
      : this.maintenanceWorkOrderService.create(createdObj);
	  saveRequest.subscribe({
      next: data => {	   
         // this.messageService.showSuccess(MaintenanceWorkOrder +  'Details Updated sucessfully.');
		 this._location.back();     
      },
      error: err => { 
	   this.messageService.showError(err);
       this.spinner.hide(); 
	  },
      complete: () => { this.spinner.hide(); }
    });
  } 

}



