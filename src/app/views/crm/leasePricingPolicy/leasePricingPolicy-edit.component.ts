import { Component, DestroyRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl,  Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';  
 
 
import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';
import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component'; 
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { ISelectItem } from '@/shared/ISelectItem';
import { ILeasePricingPolicy } from './leasePricingPolicy';
import { LeasePricingPolicyService } from './leasePricingPolicy.service';
import { PricingSimulatorService } from '@/views/business/pricingSimulator/pricing-simulator.service';


@Component({
  selector: 'app-leasePricingPolicy-edit',
  standalone: false,
  templateUrl: './leasePricingPolicy-edit.component.html',
  providers: [ MessageService]
})
export class LeasePricingPolicyEditComponent implements OnInit {

  selectedId: number;
  isLoading: boolean = false;
  leasePricingPolicy: ILeasePricingPolicy = null;
  permission = {} as IPermission;
  Caption: string = 'Loading...';
  assetcategoryidOptions: ISelectItem[] = [];
defaultpricingmodecodeOptions: ISelectItem[] = [];
pricingMethodOptionsLoading = false;
private pricingMethodsRequestId = 0;
leasetypecodeOptions: ISelectItem[] = [];
currencycodeOptions: ISelectItem[] = [];
recordstatusOptions: ISelectItem[] = [];

   editForm: any; 
  objMaster : ILeasePricingPolicy = {} as ILeasePricingPolicy;


  constructor( 
    private activatedRouter: ActivatedRoute,  
	private fb: FormBuilder,
	private router: Router, 	
	private _location: Location,
	private leasePricingPolicyService: LeasePricingPolicyService, 
	private loggedInUserService : LoggedInUserService,
    private pricingSimulatorService: PricingSimulatorService,
    private destroyRef: DestroyRef
	) {
  }
  
    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent;

 

  ngOnInit(): void {
   this.objMaster = { ...this.leasePricingPolicy };

    this.editForm = this.fb.group({
     Id: new FormControl(0, [Validators.required]),
AssetCategoryId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
PolicyCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
PolicyName: new FormControl('', [Validators.required, Validators.maxLength(100), ]),
DefaultPricingModeCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
DefaultFundingRate: new FormControl(0, []),
MinimumFundingRate: new FormControl(0, []),
MaximumTermMonths: new FormControl(0, [Validators.min(-32768), Validators.max(32767)]),
MinimumDownPaymentPct: new FormControl(0, []),
MaximumResidualPct: new FormControl(0, []),
ItcBenefitPassThroughPercentage: new FormControl(100, [Validators.min(0), Validators.max(100)]),
LeaseTypeCode: new FormControl('', [Validators.maxLength(20)]),
MaximumFundingRate: new FormControl(null, []),
MaximumContractValue: new FormControl(null, []),
MaximumDiscountAmount: new FormControl(null, []),
ApprovalThresholdAmount: new FormControl(null, []),
ExceptionThresholdAmount: new FormControl(null, []),
RequireCommercialApproval: new FormControl(false, []),
BlockPolicyViolations: new FormControl(true, []),
CurrencyCode: new FormControl('', [Validators.maxLength(20), ]), 
EffectiveFrom: new FormControl(new Date(), [Validators.required]),
EffectiveTo: new FormControl(new Date(), []),
RecordStatus: new FormControl('', [Validators.required, Validators.maxLength(20), ]),

    });

   this.loggedInUserService.bindEntityLookup(this.editForm, 'AssetCategoryId', 'asset-categories', options => this.assetcategoryidOptions = options, error => this.messageService?.showError(error), this.destroyRef);
    this.editForm.get('AssetCategoryId')?.valueChanges.subscribe((assetCategoryId: number) =>
      this.loadPermittedPricingMethods(Number(assetCategoryId) || 0));
    this.leasetypecodeOptions = this.loggedInUserService.getPicklistOptions('LeaseTypeCode');
this.currencycodeOptions = this.loggedInUserService.getPicklistOptions('CurrencyCode');
this.recordstatusOptions = this.loggedInUserService.getPicklistOptions('RecordStatus');

     this.selectedId = this.activatedRouter.snapshot.params['id'];
  }

  private loadPermittedPricingMethods(assetCategoryId: number): void {
    const requestId = ++this.pricingMethodsRequestId;
    this.pricingMethodOptionsLoading = true;
    this.pricingSimulatorService.getMethodOptions(assetCategoryId).subscribe({
      next: options => {
        if (requestId !== this.pricingMethodsRequestId) return;
        this.defaultpricingmodecodeOptions = (options?.Methods || []).map((method, index) => ({
          Id: index + 1,
          Value: method.Code,
          Text: method.Name
        }));

        const selected = this.editForm.get('DefaultPricingModeCode')?.value;
        if (!this.defaultpricingmodecodeOptions.some(option => option.Value === selected)) {
          this.editForm.get('DefaultPricingModeCode')?.setValue(options?.DefaultPricingMethodCode || null);
        }
      },
      error: error => {
        if (requestId === this.pricingMethodsRequestId) this.messageService?.showError(error);
      },
      complete: () => {
        if (requestId === this.pricingMethodsRequestId) this.pricingMethodOptionsLoading = false;
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loadUI();
    }, 500); 
  }


  loadUI(): void {
    this.isLoading = true; 
    this.leasePricingPolicyService.getById(this.selectedId).subscribe({
      next: data => {	        
        this.leasePricingPolicy = data.data;
		this.permission = data.permission;
        this.objMaster = { ...this.leasePricingPolicy };
        this.populateUI(this.leasePricingPolicy);
      },
      error: err => { this.messageService.showSuccess(err); },
      complete: () => { this.isLoading = false; }
    }); 
  } 

  populateUI(obj: ILeasePricingPolicy): void {  
    this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  AssetCategoryId: obj.AssetCategoryId || 0,
PolicyCode: obj.PolicyCode || '',
PolicyName: obj.PolicyName || '',
DefaultPricingModeCode: obj.DefaultPricingModeCode || '',
DefaultFundingRate: obj.DefaultFundingRate || 0,
MinimumFundingRate: obj.MinimumFundingRate || 0,
MaximumTermMonths: obj.MaximumTermMonths || 0,
MinimumDownPaymentPct: obj.MinimumDownPaymentPct || 0,
MaximumResidualPct: obj.MaximumResidualPct || 0,
ItcBenefitPassThroughPercentage: obj.ItcBenefitPassThroughPercentage ?? 100,
LeaseTypeCode: obj.LeaseTypeCode || '',
MaximumFundingRate: obj.MaximumFundingRate ?? null,
MaximumContractValue: obj.MaximumContractValue ?? null,
MaximumDiscountAmount: obj.MaximumDiscountAmount ?? null,
ApprovalThresholdAmount: obj.ApprovalThresholdAmount ?? null,
ExceptionThresholdAmount: obj.ExceptionThresholdAmount ?? null,
RequireCommercialApproval: !!obj.RequireCommercialApproval,
BlockPolicyViolations: obj.BlockPolicyViolations !== false,
CurrencyCode: obj.CurrencyCode || '',
EffectiveFrom:  obj.EffectiveFrom || new Date(),
EffectiveTo:  obj.EffectiveTo || new Date(),
RecordStatus: obj.RecordStatus || '',
 
      }
    );
    this.loadPermittedPricingMethods(Number(obj.AssetCategoryId) || 0);
   
	 this.Caption = "LeasePricingPolicy Details #" + obj.Id;
  } 

  onOptionItemClicked(key: string): void {
    if (key == "Create") {
      this.router.navigate(['/business/origination/config/lease-pricing-policies/create']);
    }
    else if (key == "Save") {
      this.Save();
    }
    else if (key == "Cancel") {
      this.onCancel();
    }

  }



  onCancel(): void {
    this.leasePricingPolicy = { ...this.objMaster };
	var obj  = this.leasePricingPolicy;
   this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  AssetCategoryId: obj.AssetCategoryId || 0,
PolicyCode: obj.PolicyCode || '',
PolicyName: obj.PolicyName || '',
DefaultPricingModeCode: obj.DefaultPricingModeCode || '',
DefaultFundingRate: obj.DefaultFundingRate || 0,
MinimumFundingRate: obj.MinimumFundingRate || 0,
MaximumTermMonths: obj.MaximumTermMonths || 0,
MinimumDownPaymentPct: obj.MinimumDownPaymentPct || 0,
MaximumResidualPct: obj.MaximumResidualPct || 0,
ItcBenefitPassThroughPercentage: obj.ItcBenefitPassThroughPercentage ?? 100,
LeaseTypeCode: obj.LeaseTypeCode || '',
MaximumFundingRate: obj.MaximumFundingRate ?? null,
MaximumContractValue: obj.MaximumContractValue ?? null,
MaximumDiscountAmount: obj.MaximumDiscountAmount ?? null,
ApprovalThresholdAmount: obj.ApprovalThresholdAmount ?? null,
ExceptionThresholdAmount: obj.ExceptionThresholdAmount ?? null,
RequireCommercialApproval: !!obj.RequireCommercialApproval,
BlockPolicyViolations: obj.BlockPolicyViolations !== false,
CurrencyCode: obj.CurrencyCode || '',
EffectiveFrom:  obj.EffectiveFrom || new Date(),
EffectiveTo:  obj.EffectiveTo || new Date(),
RecordStatus: obj.RecordStatus || '',
 
      }
    );
   
    this.editForm.reset();
  }



  Save(): void {
  
        if (!this.editForm.valid) {
            this.messageService.showError('One or more validation failed. Please clear error to continue...');
            return;
        }
	
     const formValues = this.editForm.value; 
	 var updatedObj = { 
      Id: this.objMaster.Id,
      RowVersionStr : this.objMaster.RowVersionStr,
     AssetCategoryId:  formValues.AssetCategoryId || null,
PolicyCode:  formValues.PolicyCode || null,
PolicyName:  formValues.PolicyName || null,
DefaultPricingModeCode:  formValues.DefaultPricingModeCode || null,
DefaultFundingRate:  formValues.DefaultFundingRate || null,
MinimumFundingRate:  formValues.MinimumFundingRate || null,
MaximumTermMonths:  formValues.MaximumTermMonths || null,
MinimumDownPaymentPct:  formValues.MinimumDownPaymentPct || null,
MaximumResidualPct:  formValues.MaximumResidualPct || null,
ItcBenefitPassThroughPercentage: formValues.ItcBenefitPassThroughPercentage ?? 100,
LeaseTypeCode: formValues.LeaseTypeCode || null,
MaximumFundingRate: formValues.MaximumFundingRate ?? null,
MaximumContractValue: formValues.MaximumContractValue ?? null,
MaximumDiscountAmount: formValues.MaximumDiscountAmount ?? null,
ApprovalThresholdAmount: formValues.ApprovalThresholdAmount ?? null,
ExceptionThresholdAmount: formValues.ExceptionThresholdAmount ?? null,
RequireCommercialApproval: !!formValues.RequireCommercialApproval,
BlockPolicyViolations: formValues.BlockPolicyViolations !== false,
CurrencyCode:  formValues.CurrencyCode || null,
EffectiveFrom:  formValues.EffectiveFrom || null,
EffectiveTo:  formValues.EffectiveTo || null,
RecordStatus:  formValues.RecordStatus || null,

    } as ILeasePricingPolicy ;
	
	this.spinner.show();  	   
    this.leasePricingPolicyService.update(this.leasePricingPolicy.Id, updatedObj).subscribe({
      next: data => {
        //this.messageService.showSuccess(LeasePricingPolicy +  'Details Updated sucessfully.');
		//this.editForm.reset();
		this._location.back();
      },
      error: err => { 
       this.messageService.showError(err);
       this.spinner.hide(); 
	  },
      complete: () => { this.spinner.hide();}
    });
  }
}
