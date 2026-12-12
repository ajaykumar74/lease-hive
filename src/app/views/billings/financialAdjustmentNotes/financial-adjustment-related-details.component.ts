import { Component, Input, OnChanges } from '@angular/core';
import { Router } from '@angular/router';
import { FinancialAdjustmentNotesService } from './financial-adjustment-notes.service';

@Component({ selector: 'app-financial-adjustment-related-details', templateUrl: './financial-adjustment-related-details.component.html', standalone: false })
export class FinancialAdjustmentRelatedDetailsComponent implements OnChanges {
  @Input() sourceType = ''; @Input() sourceReference = ''; @Input() context: any = {}; @Input() allowCreate = false;
  @Input() recovery = false; @Input() adjustments = false;
  @Input() recoveryUnavailableReason = '';
  notes: any[] = []; loading = false; error = ''; success = '';
  constructor(private api: FinancialAdjustmentNotesService, private router: Router) { }
  ngOnChanges() { if (this.sourceType && this.sourceReference && this.sourceReference !== 'undefined' && this.sourceReference !== '0') this.load(); }
  load() { this.loading = true; this.api.related(this.sourceType, this.sourceReference).subscribe({ next: result => { this.notes = result?.data || []; this.loading = false; }, error: () => { this.notes = []; this.loading = false; } }); }
  value(note: any, name: string) { return note?.[name] ?? note?.[name[0].toUpperCase() + name.slice(1)]; }
  get recoveryBilledBeforeTax(): number { return this.notes.filter(note => !['REJECTED', 'CANCELLED'].includes(String(this.value(note, 'approvalStatus')).toUpperCase()) && String(this.value(note, 'postingStatus')).toUpperCase() !== 'REVERSED').reduce((total, note) => total + Number(this.value(note, 'netAmount') || 0), 0); }
  get remainingEligibleRecovery(): number { return Math.max(0, Number(this.context?.eligibleRecoveryAmount || 0) - this.recoveryBilledBeforeTax); }
  get recoveryCreationAllowed(): boolean { return this.allowCreate && this.remainingEligibleRecovery > 0; }
  create(kind: 'RECOVERY' | 'DEBIT' | 'CREDIT') {
    const c = this.context || {}; const path = kind === 'RECOVERY' ? '/billing-finance/expense-recoveries' : kind === 'CREDIT' ? '/billing-finance/credit-notes' : '/billing-finance/debit-notes';
    if (kind === 'RECOVERY') {
      const requestedNet = Number(c.netAmount || 0); const netAmount = Math.min(requestedNet, this.remainingEligibleRecovery);
      const taxAmount = requestedNet > 0 ? +(Number(c.taxAmount || 0) * netAmount / requestedNet).toFixed(2) : 0;
      if (!c.organisationId || !c.partyId || netAmount <= 0 || Number(c.eligibleRecoveryAmount || 0) <= 0) {
        this.error = 'This work order does not have the customer and eligible recovery details required to create a debit note.';
        return;
      }
      this.loading = true; this.error = ''; this.success = '';
      this.api.create({
        documentKind: 'DEBIT', partyRole: 'CUSTOMER', businessPurpose: 'RECOVERY',
        organisationId: c.organisationId, partyId: c.partyId, assetUserId: c.assetUserId || null,
        assetId: c.assetId || null, contractId: c.contractId || null, currencyCode: c.currencyCode || 'INR',
        exchangeRate: Number(c.exchangeRate) || 1, noteDate: new Date().toISOString().slice(0, 10),
        reasonCode: c.reasonCode || 'MAINTENANCE_RECOVERY', originalExpenseAmount: Number(c.originalExpenseAmount || netAmount),
        eligibleRecoveryAmount: Number(c.eligibleRecoveryAmount || netAmount), recoveryPercentage: 0, allowOverRecovery: false,
        sourceTransactionType: this.sourceType, sourceTransactionReference: this.sourceReference,
        lines: [{ description: c.lineDescription || `${this.sourceType} recovery`, quantity: 1, netAmount,
          taxRate: netAmount ? +(taxAmount * 100 / netAmount).toFixed(4) : 0, taxAmount, grossAmount: netAmount + taxAmount }]
      }).subscribe({
        next: () => { this.success = 'Recovery debit note created as a draft.'; this.load(); },
        error: e => { this.error = e?.error?.message || 'The recovery debit note could not be created.'; this.loading = false; }
      });
      return;
    }
    this.router.navigate([`${path}/create`], { queryParams: { ...c, sourceType: this.sourceType, sourceReference: this.sourceReference, documentKind: kind === 'CREDIT' ? 'CREDIT' : 'DEBIT', businessPurpose: 'ADJUSTMENT' } });
  }
  notePath(note: any) { return this.value(note, 'documentKind') === 'CREDIT' ? '/billing-finance/credit-notes' : this.value(note, 'businessPurpose') === 'RECOVERY' ? '/billing-finance/expense-recoveries' : '/billing-finance/debit-notes'; }
  journalPath(note: any) { return this.value(note, 'journalId') ? ['/billing-finance/accounting/journals/view', this.value(note, 'journalId')] : null; }
}
