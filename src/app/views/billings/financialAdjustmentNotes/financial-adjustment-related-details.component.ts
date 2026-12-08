import { Component, Input, OnChanges } from '@angular/core';
import { Router } from '@angular/router';
import { FinancialAdjustmentNotesService } from './financial-adjustment-notes.service';

@Component({ selector: 'app-financial-adjustment-related-details', templateUrl: './financial-adjustment-related-details.component.html', standalone: false })
export class FinancialAdjustmentRelatedDetailsComponent implements OnChanges {
  @Input() sourceType = ''; @Input() sourceReference = ''; @Input() context: any = {}; @Input() allowCreate = false;
  @Input() recovery = false; @Input() adjustments = false;
  notes: any[] = []; loading = false;
  constructor(private api: FinancialAdjustmentNotesService, private router: Router) { }
  ngOnChanges() { if (this.sourceType && this.sourceReference && this.sourceReference !== 'undefined' && this.sourceReference !== '0') this.load(); }
  load() { this.loading = true; this.api.related(this.sourceType, this.sourceReference).subscribe({ next: result => { this.notes = result?.data || []; this.loading = false; }, error: () => { this.notes = []; this.loading = false; } }); }
  value(note: any, name: string) { return note?.[name] ?? note?.[name[0].toUpperCase() + name.slice(1)]; }
  create(kind: 'RECOVERY' | 'DEBIT' | 'CREDIT') {
    const c = this.context || {}; const path = kind === 'RECOVERY' ? '/billing-finance/expense-recoveries' : kind === 'CREDIT' ? '/billing-finance/credit-notes' : '/billing-finance/debit-notes';
    const context = kind === 'RECOVERY' ? { ...c, partyRole: 'CUSTOMER' } : c;
    this.router.navigate([path], { queryParams: { ...context, sourceType: this.sourceType, sourceReference: this.sourceReference, documentKind: kind === 'CREDIT' ? 'CREDIT' : 'DEBIT', businessPurpose: kind === 'RECOVERY' ? 'RECOVERY' : 'ADJUSTMENT' } });
  }
  notePath(note: any) { return this.value(note, 'documentKind') === 'CREDIT' ? '/billing-finance/credit-notes' : this.value(note, 'businessPurpose') === 'RECOVERY' ? '/billing-finance/expense-recoveries' : '/billing-finance/debit-notes'; }
  journalPath(note: any) { return this.value(note, 'journalId') ? ['/billing-finance/accounting/journals/view', this.value(note, 'journalId')] : null; }
}
