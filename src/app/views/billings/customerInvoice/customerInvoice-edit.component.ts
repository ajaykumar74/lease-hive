import { Component, Input, OnInit, ViewChild, DestroyRef, inject } from '@angular/core';
import { FormBuilder, FormControl,  Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';  
 
 
import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';
import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component'; 
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { ISelectItem } from '@/shared/ISelectItem';
import { ICustomerInvoice } from './customerInvoice';
import { CustomerInvoiceService } from './customerInvoice.service';
import { CustomerInvoiceLineAssetAllocation } from './customerInvoice.service';
import { FinancialAdjustmentNotesService } from '../financialAdjustmentNotes/financial-adjustment-notes.service';


@Component({
  selector: 'app-customerInvoice-edit',
  standalone: false,
  templateUrl: './customerInvoice-edit.component.html',
  styleUrls: ['./customerInvoice-edit.component.css'],
  providers: [ MessageService]
})
export class CustomerInvoiceEditComponent implements OnInit {
  private readonly entityLookupDestroyRef = inject(DestroyRef);

  selectedId: number;
  isLoading: boolean = false;
  customerInvoice: ICustomerInvoice = null;
  permission = {} as IPermission;
  Caption: string = 'Loading...';
  invoicestatusidOptions: ISelectItem[] = [];
billingorganisationidOptions: ISelectItem[] = [];
customerpartyidOptions: ISelectItem[] = [];
leasecontractidOptions: ISelectItem[] = [];
recordstatusOptions: ISelectItem[] = [];

   editForm: any; 
  objMaster : ICustomerInvoice = {} as ICustomerInvoice;
  isIssued = false;
  isInvoiceActionInProgress = false;
  assetAllocations: CustomerInvoiceLineAssetAllocation[] = [];
  relatedCreditNote: any = null;
  isCreditNoteLookupInProgress = false;


  constructor( 
    private activatedRouter: ActivatedRoute,  
	private fb: FormBuilder,
	private router: Router, 	
	private _location: Location,
	private customerInvoiceService: CustomerInvoiceService, 
	private financialAdjustmentNotesService: FinancialAdjustmentNotesService,
	private loggedInUserService : LoggedInUserService
	) {
  }
  
    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent;

 

  ngOnInit(): void {
   this.objMaster = { ...this.customerInvoice };

    this.editForm = this.fb.group({
     Id: new FormControl(0, [Validators.required]),
InvoiceStatusId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
BillingOrganisationId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
CustomerPartyId: new FormControl(0, [Validators.required, Validators.min(-2147483648), Validators.max(2147483647)]),
LeaseContractId: new FormControl(0, [Validators.min(-2147483648), Validators.max(2147483647)]),
InvoiceDate: new FormControl(new Date(), [Validators.required]),
DueDate: new FormControl(new Date(), [Validators.required]),
CurrencyCode: new FormControl('', [Validators.required, Validators.maxLength(20), ]),
ExchangeRate: new FormControl(0, [Validators.required]),
SubtotalAmount: new FormControl(0, [Validators.required]),
TaxAmount: new FormControl(0, [Validators.required]),
GrossAmount: new FormControl(0, [Validators.required]),
OutstandingAmount: new FormControl(0, [Validators.required]),
PaymentTermDays: new FormControl(0, [Validators.min(-32768), Validators.max(32767)]),
BillingAddressSnapshot: new FormControl('', [Validators.required, Validators.maxLength(1000), ]),
CustomerTaxRegistrationSnapshot: new FormControl('', [Validators.maxLength(40), ]), 
OrganisationTaxRegistrationSnapshot: new FormControl('', [Validators.maxLength(40), ]), 
PlaceOfSupplyCode: new FormControl('', [Validators.maxLength(20), ]), 
IssuedAtUtc: new FormControl(new Date(), []),
ExternalEInvoiceRef: new FormControl('', [Validators.maxLength(100), ]), 
RecordStatus: new FormControl('', [Validators.required, Validators.maxLength(20), ]),

    });

   this.loggedInUserService.bindEntityLookup(this.editForm, 'InvoiceStatusId', 'invoice-statuses',
      options => this.invoicestatusidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'BillingOrganisationId', 'organisations',
      options => this.billingorganisationidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'CustomerPartyId', 'parties',
      options => this.customerpartyidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef);
this.loggedInUserService.bindEntityLookup(this.editForm, 'LeaseContractId', 'lease-contracts',
      options => this.leasecontractidOptions = options, error => setTimeout(() => this.messageService?.showError(error)),
      this.entityLookupDestroyRef, {"CustomerPartyId":"CustomerPartyId"});
this.recordstatusOptions = this.loggedInUserService.getPicklistOptions('RecordStatus');

     this.selectedId = this.activatedRouter.snapshot.params['id'];
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.loadUI();
    }, 500); 
  }


  loadUI(): void {
    this.isLoading = true; 
    this.customerInvoiceService.getById(this.selectedId).subscribe({
      next: data => {	        
        this.customerInvoice = data.data;
		this.permission = data.permission;
        this.objMaster = { ...this.customerInvoice };
        this.populateUI(this.customerInvoice);
      },
      error: err => { this.messageService.showSuccess(err); },
      complete: () => { this.isLoading = false; }
    }); 
  } 

  populateUI(obj: ICustomerInvoice): void {  
    this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  InvoiceStatusId: obj.InvoiceStatusId || 0,
BillingOrganisationId: obj.BillingOrganisationId || 0,
CustomerPartyId: obj.CustomerPartyId || 0,
LeaseContractId: obj.LeaseContractId || 0,
InvoiceDate:  obj.InvoiceDate || null,
DueDate:  obj.DueDate || null,
CurrencyCode: obj.CurrencyCode || '',
ExchangeRate: obj.ExchangeRate || 0,
SubtotalAmount: obj.SubtotalAmount || 0,
TaxAmount: obj.TaxAmount || 0,
GrossAmount: obj.GrossAmount || 0,
OutstandingAmount: obj.OutstandingAmount || 0,
PaymentTermDays: obj.PaymentTermDays || 0,
BillingAddressSnapshot: obj.BillingAddressSnapshot || '',
CustomerTaxRegistrationSnapshot: obj.CustomerTaxRegistrationSnapshot || '',
OrganisationTaxRegistrationSnapshot: obj.OrganisationTaxRegistrationSnapshot || '',
PlaceOfSupplyCode: obj.PlaceOfSupplyCode || '',
IssuedAtUtc:  obj.IssuedAtUtc || null,
ExternalEInvoiceRef: obj.ExternalEInvoiceRef || '',
RecordStatus: obj.RecordStatus || '',
 
      }
    );
    this.isIssued = !!obj.IsIssued || !!obj.IssuedAtUtc;
    this.editForm.disable({ emitEvent: false });
    this.editForm.markAsPristine();
   
	 this.Caption = "CustomerInvoice Details #" + obj.Id;
    this.loadAssetAllocations();
    this.loadRelatedCreditNote();
  } 

  onOptionItemClicked(key: string): void {
    if (key == "Create") {
      this.router.navigate(['/billing-finance/invoices/create', { id: -1 }]);
    }
    else if (key == "Save") {
      this.Save();
    }
    else if (key == "Cancel") {
      this.onCancel();
    }

  }



  onCancel(): void {
    this.customerInvoice = { ...this.objMaster };
	var obj  = this.customerInvoice;
   this.editForm.patchValue(
      {
	   Id: obj.Id || 0,
	  InvoiceStatusId: obj.InvoiceStatusId || 0,
BillingOrganisationId: obj.BillingOrganisationId || 0,
CustomerPartyId: obj.CustomerPartyId || 0,
LeaseContractId: obj.LeaseContractId || 0,
InvoiceDate:  obj.InvoiceDate || null,
DueDate:  obj.DueDate || null,
CurrencyCode: obj.CurrencyCode || '',
ExchangeRate: obj.ExchangeRate || 0,
SubtotalAmount: obj.SubtotalAmount || 0,
TaxAmount: obj.TaxAmount || 0,
GrossAmount: obj.GrossAmount || 0,
OutstandingAmount: obj.OutstandingAmount || 0,
PaymentTermDays: obj.PaymentTermDays || 0,
BillingAddressSnapshot: obj.BillingAddressSnapshot || '',
CustomerTaxRegistrationSnapshot: obj.CustomerTaxRegistrationSnapshot || '',
OrganisationTaxRegistrationSnapshot: obj.OrganisationTaxRegistrationSnapshot || '',
PlaceOfSupplyCode: obj.PlaceOfSupplyCode || '',
IssuedAtUtc:  obj.IssuedAtUtc || null,
ExternalEInvoiceRef: obj.ExternalEInvoiceRef || '',
RecordStatus: obj.RecordStatus || '',
 
      }
    );
   
    this.editForm.reset();
  }



  Save(): void {
        if (this.isIssued) {
            this.messageService.showError('Issued invoices are read-only. Financial values cannot be changed after issuance.');
            return;
        }
  
        if (!this.editForm.valid) {
            this.messageService.showError('One or more validation failed. Please clear error to continue...');
            return;
        }
	
     const formValues = this.editForm.value; 
	 var updatedObj = { 
      Id: this.objMaster.Id,
      RowVersionStr : this.objMaster.RowVersionStr,
     InvoiceStatusId:  formValues.InvoiceStatusId || 0,
BillingOrganisationId:  formValues.BillingOrganisationId || 0,
CustomerPartyId:  formValues.CustomerPartyId || 0,
LeaseContractId:  formValues.LeaseContractId || 0,
InvoiceDate:  formValues.InvoiceDate || null,
DueDate:  formValues.DueDate || null,
CurrencyCode:  formValues.CurrencyCode || null,
ExchangeRate:  formValues.ExchangeRate || 0,
SubtotalAmount:  formValues.SubtotalAmount || 0,
TaxAmount:  formValues.TaxAmount || 0,
GrossAmount:  formValues.GrossAmount || 0,
OutstandingAmount:  formValues.OutstandingAmount || 0,
PaymentTermDays:  formValues.PaymentTermDays || 0,
BillingAddressSnapshot:  formValues.BillingAddressSnapshot || null,
CustomerTaxRegistrationSnapshot:  formValues.CustomerTaxRegistrationSnapshot || null,
OrganisationTaxRegistrationSnapshot:  formValues.OrganisationTaxRegistrationSnapshot || null,
PlaceOfSupplyCode:  formValues.PlaceOfSupplyCode || null,
IssuedAtUtc:  formValues.IssuedAtUtc || null,
ExternalEInvoiceRef:  formValues.ExternalEInvoiceRef || null,
RecordStatus:  formValues.RecordStatus || null,

    } as ICustomerInvoice ;
	
	this.spinner.show();  	   
    this.customerInvoiceService.update(this.customerInvoice.Id, updatedObj).subscribe({
      next: data => {
        //this.messageService.showSuccess(CustomerInvoice +  'Details Updated sucessfully.');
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

  get invoiceStatusCode(): string {
    return String(this.customerInvoice?.InvoiceStatusCode || '').toUpperCase();
  }

  get canManageInvoice(): boolean {
    return !!this.permission?.CanUpdate && !this.isInvoiceActionInProgress;
  }

  get canCreateCreditNote(): boolean {
    return !!this.permission?.CanCreate && !this.isTestBillingRun && !this.relatedCreditNote && !this.isCreditNoteLookupInProgress;
  }

  createCreditNote(): void {
    if (!this.canCreateCreditNote) return;
    this.router.navigate(['/billing-finance/credit-notes/create'], {
      queryParams: { customerInvoiceId: this.selectedId }
    });
  }

  viewCreditNote(): void {
    const id = this.relatedCreditNote?.id ?? this.relatedCreditNote?.Id;
    if (id) this.router.navigate(['/billing-finance/credit-notes/view', id]);
  }

  assetLabel(asset: CustomerInvoiceLineAssetAllocation): string {
    const details = [asset.AssetDescription, asset.AssetMakeName, asset.AssetModelName].filter(Boolean).join(' · ');
    const identifier = asset.RegistrationNumber || asset.SerialNumber;
    return details ? `${details}${identifier ? ` (${identifier})` : ''}` : `Asset #${asset.AssetId}`;
  }

  private loadAssetAllocations(): void {
    this.customerInvoiceService.getAssetAllocations(this.selectedId).subscribe({
      next: response => this.assetAllocations = response?.data ?? response ?? [],
      error: error => this.messageService?.showError(this.getErrorMessage(error))
    });
  }

  private loadRelatedCreditNote(): void {
    this.isCreditNoteLookupInProgress = true;
    this.financialAdjustmentNotesService.related('CustomerInvoice', String(this.selectedId)).subscribe({
      next: response => this.relatedCreditNote = (response?.data ?? []).find((note: any) => String(note.documentKind ?? note.DocumentKind).toUpperCase() === 'CREDIT') ?? null,
      error: error => this.messageService?.showError(this.getErrorMessage(error)),
      complete: () => this.isCreditNoteLookupInProgress = false
    });
  }

  get canIssueInvoice(): boolean {
    return !this.isIssued && !this.isTestBillingRun && (this.invoiceStatusCode === 'DRAFT' || this.invoiceStatusCode === 'APPROVED') && this.canManageInvoice;
  }

  get isTestBillingRun(): boolean {
    return this.customerInvoice?.IsTestBillingRun === true;
  }

  previewInvoice(): void {
    if (this.isInvoiceActionInProgress) return;
    this.isInvoiceActionInProgress = true;
    this.customerInvoiceService.previewInvoicePdf(this.selectedId).subscribe({
      next: pdf => this.openPdf(pdf, this.isIssued ? `Invoice-${this.customerInvoice.InvoiceId}.pdf` : `Invoice-${this.selectedId}-draft-preview.pdf`),
      error: error => this.messageService?.showError(this.getErrorMessage(error)),
      complete: () => this.isInvoiceActionInProgress = false
    });
  }

  downloadInvoice(): void {
    if (!this.isIssued || this.isInvoiceActionInProgress) return;
    this.isInvoiceActionInProgress = true;
    this.customerInvoiceService.downloadInvoicePdf(this.selectedId).subscribe({
      next: pdf => this.downloadPdf(pdf, `Invoice-${this.customerInvoice.InvoiceId}.pdf`),
      error: error => this.messageService?.showError(this.getErrorMessage(error)),
      complete: () => this.isInvoiceActionInProgress = false
    });
  }

  issueInvoice(): void {
    if (!this.canIssueInvoice) return;
    // Some asynchronous lookup controls can leave the Angular form dirty
    // after hydration even though they did not change an invoice value. Do
    // not let that false-positive prevent issuance; compare the persisted
    // invoice fields so genuine unsaved edits remain protected.
    if (this.hasUnsavedInvoiceChanges()) {
      this.messageService?.showError('Save or cancel your changes before issuing this invoice.');
      return;
    }
    this.isInvoiceActionInProgress = true;
    this.spinner?.show();
    this.customerInvoiceService.issueInvoice(this.selectedId).subscribe({
      next: response => {
        this.messageService?.showSuccess(response?.data?.EmailQueueWarning || 'Invoice issued and final PDF created.');
        this.loadUI();
      },
      error: error => this.messageService?.showError(this.getErrorMessage(error)),
      complete: () => { this.isInvoiceActionInProgress = false; this.spinner?.hide(); }
    });
  }

  resendInvoiceEmail(): void {
    if (!this.isIssued || !this.canManageInvoice) return;
    this.isInvoiceActionInProgress = true;
    this.customerInvoiceService.resendInvoiceEmail(this.selectedId).subscribe({
      next: () => this.messageService?.showSuccess('Invoice email queued for delivery.'),
      error: error => this.messageService?.showError(this.getErrorMessage(error)),
      complete: () => this.isInvoiceActionInProgress = false
    });
  }

  viewCustomerPortalInvoice(): void {
    if (this.isIssued) this.router.navigate(['/customer-portal/invoices']);
  }

  private openPdf(blob: Blob, _filename: string): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  private downloadPdf(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  private getErrorMessage(error: any): string {
    const payload = error?.error || error;
    const errors = payload?.Errors || payload?.errors;
    if (Array.isArray(errors) && errors.length) return errors.join(' ');
    return payload?.ErrorMessage || payload?.message || payload?.Message || 'The invoice action could not be completed.';
  }

  private hasUnsavedInvoiceChanges(): boolean {
    const value = this.editForm.getRawValue();
    const saved = this.objMaster;
    const fields: (keyof ICustomerInvoice)[] = [
      'InvoiceStatusId', 'BillingOrganisationId', 'CustomerPartyId', 'LeaseContractId',
      'CurrencyCode', 'ExchangeRate', 'SubtotalAmount', 'TaxAmount', 'GrossAmount',
      'OutstandingAmount', 'PaymentTermDays', 'BillingAddressSnapshot',
      'CustomerTaxRegistrationSnapshot', 'OrganisationTaxRegistrationSnapshot',
      'PlaceOfSupplyCode', 'ExternalEInvoiceRef', 'RecordStatus'
    ];

    return fields.some(field => !this.valuesMatch(value[field], saved[field])) ||
      !this.dateMatches(value.InvoiceDate, saved.InvoiceDate) ||
      !this.dateMatches(value.DueDate, saved.DueDate) ||
      !this.dateMatches(value.IssuedAtUtc, saved.IssuedAtUtc);
  }

  private valuesMatch(left: unknown, right: unknown): boolean {
    if (typeof left === 'number' || typeof right === 'number') {
      return Number(left ?? 0) === Number(right ?? 0);
    }
    return (left ?? '') === (right ?? '');
  }

  private dateMatches(left: unknown, right: unknown): boolean {
    const normalise = (value: unknown): string => {
      if (!value) return '';
      if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : value.toISOString().slice(0, 10);
      return String(value).slice(0, 10);
    };
    return normalise(left) === normalise(right);
  }
}
