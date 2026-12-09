import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FinancialAdjustmentNotesService } from './financial-adjustment-notes.service';

@Component({ selector: 'app-financial-adjustment-notes', templateUrl: './financial-adjustment-notes.component.html', styleUrls: ['./financial-adjustment-notes.component.scss'], standalone: false })
export class FinancialAdjustmentNotesComponent implements OnInit {
  loading = false; error = ''; success = ''; notes: any[] = []; filters: any = {}; note: any;
  constructor(private api: FinancialAdjustmentNotesService, private router: Router, private route: ActivatedRoute) { this.note = this.newNote(); }
  get mode(): string { return this.router.url.includes('credit-notes') ? 'CREDIT' : this.router.url.includes('expense-recoveries') ? 'RECOVERY' : 'DEBIT'; }
  get title(): string { return this.mode === 'RECOVERY' ? 'Expense Recoveries' : `${this.mode[0]}${this.mode.slice(1).toLowerCase()} Notes`; }
  ngOnInit() { this.filters.documentKind = this.mode === 'CREDIT' ? 'CREDIT' : 'DEBIT'; this.note = this.newNote(); this.applySourceContext(); this.load(); }
  newNote() { const isRecovery = this.mode === 'RECOVERY'; return { documentKind: this.mode === 'CREDIT' ? 'CREDIT' : 'DEBIT', partyRole: 'CUSTOMER', businessPurpose: isRecovery ? 'RECOVERY' : 'ADJUSTMENT', organisationId: null, partyId: null, assetUserId: null, assetId: null, contractId: null, noteDate: new Date().toISOString().slice(0, 10), currencyCode: 'INR', exchangeRate: 1, reasonCode: '', originalExpenseAmount: 0, eligibleRecoveryAmount: 0, recoveryPercentage: 0, allowOverRecovery: false, lines: [{ description: '', quantity: 1, netAmount: 0, taxRate: 0, taxAmount: 0, grossAmount: 0 }] }; }
  load() { this.loading = true; this.api.list(this.filters).subscribe({ next: r => { this.notes = r.data || []; this.loading = false; }, error: e => this.fail(e) }); }
  addLine() { this.note.lines.push({ description: '', quantity: 1, netAmount: 0, taxRate: 0, taxAmount: 0, grossAmount: 0 }); }
  removeLine(i: number) { if (this.note.lines.length > 1) this.note.lines.splice(i, 1); }
  recalculate() { this.note.lines.forEach((x: any) => { x.taxAmount = +(+x.netAmount * (+x.taxRate || 0) / 100).toFixed(2); x.grossAmount = (+x.netAmount || 0) + (+x.taxAmount || 0); }); }
  get netTotal() { return this.note.lines.reduce((sum: number, x: any) => sum + (+x.netAmount || 0), 0); }
  get taxTotal() { return this.note.lines.reduce((sum: number, x: any) => sum + (+x.taxAmount || 0), 0); }
  get grossTotal() { return this.netTotal + this.taxTotal; }
  create() { this.recalculate(); this.loading = true; this.api.create(this.note).subscribe({ next: () => { this.success = 'Draft adjustment note created.'; this.note = this.newNote(); this.load(); }, error: e => this.fail(e) }); }
  submit(row: any) { this.run(this.api.submit(this.id(row)), 'Submitted for approval.'); }
  approve(row: any) { this.run(this.api.approve(this.id(row)), 'Note approved.'); }
  reject(row: any) { const reason = window.prompt('Rejection reason'); if (reason) this.run(this.api.reject(this.id(row), reason), 'Note rejected.'); }
  issue(row: any) { this.run(this.api.issue(this.id(row)), 'Note issued and posted.'); }
  settle(row: any) { const amount = Number(window.prompt('Settlement amount')); if (amount > 0) this.run(this.api.settle(this.id(row), { amount, settlementType: this.value(row, 'partyRole') === 'SUPPLIER' ? 'PAYMENT' : 'RECEIPT', settlementDate: new Date().toISOString().slice(0, 10) }), 'Settlement recorded.'); }
  reverse(row: any) { const reason = window.prompt('Reversal reason'); if (reason) this.run(this.api.reverse(this.id(row), { postingDate: new Date().toISOString().slice(0, 10), reason }), 'Note reversed.'); }
  can(row: any, status: string) { return this.value(row, 'approvalStatus') === status; }
  issued(row: any) { return this.value(row, 'postingStatus') === 'POSTED'; }
  id(row: any): number { return this.value(row, 'id'); }
  value(row: any, name: string): any { return row[name] ?? row[name[0].toUpperCase() + name.slice(1)]; }
  private run(call: any, message: string) { this.loading = true; call.subscribe({ next: () => { this.success = message; this.load(); }, error: (e: any) => this.fail(e) }); }
  private applySourceContext() {
    const q = this.route.snapshot.queryParamMap;
    const number = (name: string) => { const value = Number(q.get(name)); return Number.isFinite(value) && value > 0 ? value : null; };
    const amount = (name: string) => { const value = Number(q.get(name)); return Number.isFinite(value) && value >= 0 ? value : 0; };
    const sourceType = q.get('sourceType'); const sourceReference = q.get('sourceReference');
    if (!sourceType || !sourceReference) return;
    this.note = { ...this.note, partyRole: q.get('partyRole') || this.note.partyRole, organisationId: number('organisationId'), partyId: number('partyId'), assetUserId: number('assetUserId'), assetId: number('assetId'), contractId: number('contractId'), originalInvoiceReference: q.get('originalInvoiceReference') || undefined, sourceTransactionType: sourceType, sourceTransactionReference: sourceReference, currencyCode: q.get('currencyCode') || this.note.currencyCode, exchangeRate: Number(q.get('exchangeRate')) || 1, originalExpenseAmount: amount('originalExpenseAmount'), eligibleRecoveryAmount: amount('eligibleRecoveryAmount'), recoveryPercentage: amount('recoveryPercentage'), reasonCode: q.get('reasonCode') || this.note.reasonCode };
    const net = amount('netAmount'); const tax = amount('taxAmount'); const lineDescription = q.get('lineDescription');
    if (net || tax || lineDescription) this.note.lines = [{ description: lineDescription || `${sourceType} adjustment`, quantity: 1, netAmount: net, taxRate: net ? +(tax * 100 / net).toFixed(4) : 0, taxAmount: tax, grossAmount: net + tax }];
  }
  private fail(e: any) { this.loading = false; this.error = e?.error?.message || 'The financial adjustment request could not be completed.'; }
}
