import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { MessageComponent } from '@/shared/message.component';
import { FinancialAdjustmentNotesService } from './financial-adjustment-notes.service';
import { CustomerInvoiceService } from '../customerInvoice/customerInvoice.service';

@Component({ selector: 'app-financial-adjustment-note-details', templateUrl: './financial-adjustment-note-details.component.html', styleUrls: ['./financial-adjustment-note-details.component.scss'], standalone: false })
export class FinancialAdjustmentNoteDetailsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  id?: number;
  loading = false;
  note: any;
  caption = 'New Debit Note';
  permission = { CanCreate: true };
  organisationOptions: any[] = [];
  partyOptions: any[] = [];
  assetUserOptions: any[] = [];
  assetOptions: any[] = [];
  contractOptions: any[] = [];
  invoiceContext = false;
  invoiceNumber = '';
  @ViewChild(MessageComponent) messageService?: MessageComponent;

  form = this.fb.group({
    documentKind: ['DEBIT'], partyRole: ['CUSTOMER', Validators.required], businessPurpose: ['ADJUSTMENT'],
    organisationId: [null as number | null, [Validators.required, Validators.min(1)]], partyId: [null as number | null, [Validators.required, Validators.min(1)]],
    assetUserId: [null as number | null], assetId: [null as number | null], contractId: [null as number | null],
    noteDate: [new Date(), Validators.required], currencyCode: ['INR', Validators.required], exchangeRate: [1, [Validators.required, Validators.min(0.0001)]],
    reasonCode: ['', Validators.required], remarks: [''], originalInvoiceReference: [''], sourceTransactionType: [''], sourceTransactionReference: [''],
    originalExpenseAmount: [0], eligibleRecoveryAmount: [0], recoveryPercentage: [0], allowOverRecovery: [false], lines: this.fb.array([this.lineGroup()])
  });

  constructor(private route: ActivatedRoute, private router: Router, private api: FinancialAdjustmentNotesService, private users: LoggedInUserService, private invoices: CustomerInvoiceService) {}

  get isEdit(): boolean { return !!this.id && this.router.url.includes('/edit/'); }
  get isView(): boolean { return !!this.id && !this.isEdit; }
  get lines(): FormArray { return this.form.controls.lines; }
  get mode(): string { return this.router.url.includes('credit-notes') ? 'CREDIT' : this.router.url.includes('expense-recoveries') ? 'RECOVERY' : 'DEBIT'; }
  get listRoute(): string { return this.mode === 'CREDIT' ? '/billing-finance/credit-notes' : this.mode === 'RECOVERY' ? '/billing-finance/expense-recoveries' : '/billing-finance/debit-notes'; }

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id')) || undefined;
    this.caption = this.id ? (this.isEdit ? 'Edit Debit Note' : 'Debit Note Details') : this.mode === 'RECOVERY' ? 'New Recovery Debit Note' : `New ${this.mode === 'CREDIT' ? 'Credit' : 'Debit'} Note`;
    if (!this.id) this.applySourceContext();
    this.bindLookups();
    if (this.id) this.load();
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.recalculate());
  }

  addLine(): void { if (!this.invoiceContext) this.lines.push(this.lineGroup()); }
  removeLine(index: number): void { if (!this.invoiceContext && this.lines.length > 1) this.lines.removeAt(index); }
  lookupText(options: any[], value: any): string { return options.find(option => Number(option.Value ?? option.Id) === Number(value))?.Text || (value ?? '—'); }
  back(): void { this.router.navigate([this.listRoute]); }

  onOptionItemClicked(action: string): void {
    if (action === 'Save') this.save();
    if (action === 'Cancel' || action === 'Back') this.back();
  }

  save(): void {
    if (this.invoiceContext && this.loading) {
      this.messageService?.showError('Please wait for the invoice context to finish loading.');
      return;
    }
    if (this.form.invalid) { this.form.markAllAsTouched(); this.messageService?.showError('Please complete the required fields.'); return; }
    this.loading = true;
    const value = this.form.getRawValue();
    const lines = value.lines.map((line: any) => ({ ...line, netAmount: Number(line.netAmount || 0), taxRate: Number(line.taxRate || 0), taxAmount: this.tax(line), grossAmount: this.gross(line) }));
    // FinancialAdjustmentNoteDto.NoteDate is a .NET DateOnly. Sending a
    // JavaScript Date serializes as a timestamp, which the API cannot bind.
    const request = { ...value, noteDate: this.toDateOnly(value.noteDate), lines };
    const save = this.isEdit ? this.api.update(this.id!, request) : this.api.create(request);
    save.subscribe({
      next: response => {
        const id = response?.data?.id ?? response?.data?.Id;
        this.messageService?.showSuccess(this.isEdit ? 'Draft adjustment note updated.' : 'Draft adjustment note created.');
        this.router.navigate(id ? [this.listRoute, 'view', id] : [this.listRoute]);
      },
      error: error => { this.loading = false; this.messageService?.showError(error); },
      complete: () => this.loading = false
    });
  }

  netTotal(): number { return this.lines.controls.reduce((total, control) => total + Number(control.get('netAmount')?.value || 0), 0); }
  taxTotal(): number { return this.lines.controls.reduce((total, control) => total + this.tax(control.getRawValue()), 0); }
  grossTotal(): number { return this.netTotal() + this.taxTotal(); }
  tax(line: any): number { return +(Number(line.netAmount || 0) * Number(line.taxRate || 0) / 100).toFixed(2); }
  gross(line: any): number { return Number(line.netAmount || 0) + this.tax(line); }

  private bindLookups(): void {
    const bind = (field: string, type: string, assign: (options: any[]) => void, parents: Record<string, string> = {}, allowUnfiltered = false) =>
      this.users.bindEntityLookup(this.form, field, type, assign, error => setTimeout(() => this.messageService?.showError(error)), this.destroyRef, parents, 'id', allowUnfiltered, true);
    bind('organisationId', 'organisations', options => this.organisationOptions = options);
    bind('partyId', 'parties', options => this.partyOptions = options);
    bind('assetId', 'assets', options => this.assetOptions = options, { PartyId: 'partyId' }, true);
    bind('assetUserId', 'asset-users', options => this.assetUserOptions = options, { AssetId: 'assetId' }, true);
    bind('contractId', 'lease-contracts', options => this.contractOptions = options, { PartyId: 'partyId' }, true);
  }

  private load(): void {
    this.loading = true;
    this.api.get(this.id!).subscribe({
      next: response => {
        this.note = response.data;
        const note = this.note;
        this.caption = `${note.adjustmentNumber || note.AdjustmentNumber || 'Debit Note'} ${this.isEdit ? 'Edit' : 'Details'}`;
        this.form.patchValue({ ...note, noteDate: this.toDate(note.noteDate ?? note.NoteDate) });
        this.lines.clear();
        (note.lines ?? note.Lines ?? []).forEach((line: any) => this.lines.push(this.lineGroup(line)));
        if (!this.lines.length) this.lines.push(this.lineGroup());
        if (!this.isEdit) this.form.disable({ emitEvent: false });
      },
      error: error => this.messageService?.showError(error),
      complete: () => this.loading = false
    });
  }

  private lineGroup(line: any = {}) { return this.fb.group({ description: [line.description ?? line.Description ?? ''], quantity: [line.quantity ?? line.Quantity ?? 1], netAmount: [line.netAmount ?? line.NetAmount ?? 0, [Validators.required, Validators.min(0)]], taxRate: [line.taxRate ?? line.TaxRate ?? 0, [Validators.required, Validators.min(0)]], taxAmount: [line.taxAmount ?? line.TaxAmount ?? 0], grossAmount: [line.grossAmount ?? line.GrossAmount ?? 0] }); }
  private recalculate(): void { this.lines.controls.forEach(control => { const line = control.getRawValue(); control.patchValue({ taxAmount: this.tax(line), grossAmount: this.gross(line) }, { emitEvent: false }); }); }
  private toDate(value: any): any { return value ? new Date(value) : new Date(); }
  private toDateOnly(value: any): string {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const pad = (part: number) => String(part).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  private applySourceContext(): void {
    const query = this.route.snapshot.queryParamMap;
    const number = (name: string) => { const value = Number(query.get(name)); return Number.isFinite(value) && value > 0 ? value : null; };
    const amount = (name: string) => { const value = Number(query.get(name)); return Number.isFinite(value) && value >= 0 ? value : 0; };
    const sourceType = query.get('sourceType'); const sourceReference = query.get('sourceReference');
    this.form.patchValue({
      documentKind: query.get('documentKind') || (this.mode === 'CREDIT' ? 'CREDIT' : 'DEBIT'), businessPurpose: query.get('businessPurpose') || (this.mode === 'RECOVERY' ? 'RECOVERY' : 'ADJUSTMENT'),
      partyRole: query.get('partyRole') || 'CUSTOMER', organisationId: number('organisationId'), partyId: number('partyId'), assetUserId: number('assetUserId'), assetId: number('assetId'), contractId: number('contractId'),
      originalInvoiceReference: query.get('originalInvoiceReference') || '', sourceTransactionType: sourceType || '', sourceTransactionReference: sourceReference || '', currencyCode: query.get('currencyCode') || 'INR', exchangeRate: Number(query.get('exchangeRate')) || 1,
      originalExpenseAmount: amount('originalExpenseAmount'), eligibleRecoveryAmount: amount('eligibleRecoveryAmount'), recoveryPercentage: amount('recoveryPercentage'), reasonCode: query.get('reasonCode') || ''
    });
    const net = amount('netAmount'); const tax = amount('taxAmount'); const description = query.get('lineDescription');
    if (net || tax || description) { this.lines.clear(); this.lines.push(this.lineGroup({ description: description || `${sourceType || 'Adjustment'} adjustment`, netAmount: net, taxRate: net ? +(tax * 100 / net).toFixed(4) : 0, taxAmount: tax, grossAmount: net + tax })); }
    const invoiceId = number('customerInvoiceId');
    if (invoiceId) this.applyCustomerInvoiceContext(invoiceId);
  }

  private applyCustomerInvoiceContext(invoiceId: number): void {
    this.invoiceContext = true;
    this.loading = true;
    this.invoices.getById(invoiceId).subscribe({
      next: response => {
        const invoice = response?.data;
        if (!invoice) { this.messageService?.showError('The selected customer invoice is unavailable.'); return; }
        this.invoiceNumber = invoice.InvoiceId || `#${invoice.Id}`;
        const net = Number(invoice.SubtotalAmount || 0); const tax = Number(invoice.TaxAmount || 0);
        this.form.patchValue({
          documentKind: 'CREDIT', partyRole: 'CUSTOMER', businessPurpose: 'ADJUSTMENT',
          organisationId: invoice.BillingOrganisationId, partyId: invoice.CustomerPartyId,
          contractId: invoice.LeaseContractId || null, originalInvoiceReference: invoice.InvoiceId || '',
          sourceTransactionType: 'CustomerInvoice', sourceTransactionReference: String(invoice.Id),
          currencyCode: invoice.CurrencyCode, exchangeRate: invoice.ExchangeRate || 1
        });
        this.lines.clear();
        this.lines.push(this.lineGroup({ description: `Credit note for invoice ${this.invoiceNumber}`, quantity: 1, netAmount: net, taxRate: net ? +(tax * 100 / net).toFixed(4) : 0, taxAmount: tax, grossAmount: net + tax }));
        ['documentKind', 'partyRole', 'businessPurpose', 'organisationId', 'partyId', 'assetUserId', 'assetId', 'contractId', 'currencyCode', 'exchangeRate', 'originalInvoiceReference', 'sourceTransactionType', 'sourceTransactionReference', 'originalExpenseAmount', 'eligibleRecoveryAmount', 'recoveryPercentage', 'allowOverRecovery'].forEach(control => this.form.get(control)?.disable({ emitEvent: false }));
        this.lines.disable({ emitEvent: false });
      },
      error: error => this.messageService?.showError(error),
      complete: () => this.loading = false
    });
  }
}
