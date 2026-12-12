import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { AccountingJournalsService } from './accounting-journals.service';

@Component({ selector: 'app-journal-details', templateUrl: './journal-details.component.html', styleUrls: ['./journal-details.component.scss'], standalone: false })
export class JournalDetailsComponent implements OnInit {
  id?: number; loading = false; error = ''; success = ''; journal: any = this.newJournal(); organisationOptions: ISelectItem[] = []; accountOptions: ISelectItem[] = []; permission = { CanCreate: true, CanUpdate: true }; formState = { dirty: true, valid: true, isDirty: false };
  constructor(private route: ActivatedRoute, private router: Router, private api: AccountingJournalsService, private lookup: LoggedInUserService) {}
  get isEdit(): boolean { return !!this.id && this.router.url.includes('/edit/'); }
  get isView(): boolean { return !!this.id && !this.isEdit; }
  get caption(): string { return this.isView ? `${this.journal.JournalNumber || 'Journal'} Details` : this.isEdit ? `${this.journal.JournalNumber || 'Journal'} Edit` : 'New Journal Draft'; }
  get debit(): number { return (this.journal.Lines || []).reduce((sum: number, line: any) => sum + Number(line.DebitAmount || 0), 0); }
  get credit(): number { return (this.journal.Lines || []).reduce((sum: number, line: any) => sum + Number(line.CreditAmount || 0), 0); }
  get difference(): number { return this.debit - this.credit; }
  ngOnInit(): void { this.id = Number(this.route.snapshot.paramMap.get('id')) || undefined; this.loadLookups(); if (this.id) this.load(); }
  newJournal(): any { const today = new Date().toISOString().slice(0, 10); return { OrganisationId: null, VoucherType: 'JOURNAL', CurrencyCode: 'INR', BaseCurrencyCode: 'INR', ExchangeRate: 1, TransactionDate: today, PostingDate: today, Lines: [{ AccountHeadId: null, DebitAmount: 0, CreditAmount: 0, Description: '' }, { AccountHeadId: null, DebitAmount: 0, CreditAmount: 0, Description: '' }] }; }
  back(): void { this.router.navigate(['/billing-finance/accounting/journal-entries']); }
  onOptionItemClicked(action: string): void { if (action === 'Save') this.save(); if (action === 'Cancel') this.reset(); if (action === 'Back') this.back(); }
  addLine(): void { this.journal.Lines.push({ AccountHeadId: null, DebitAmount: 0, CreditAmount: 0, Description: '' }); }
  removeLine(index: number): void { if (this.journal.Lines.length > 2) this.journal.Lines.splice(index, 1); }
  save(): void { if (!this.journal.OrganisationId || this.difference !== 0 || this.debit <= 0) { this.error = 'Select an organisation and enter balanced debit and credit amounts.'; return; } this.loading = true; this.api.saveDraft(this.journal).subscribe({ next: response => { const item = response.data; this.success = 'Journal draft saved.'; this.router.navigate(['/billing-finance/accounting/journal-entries/view', item.Id]); }, error: error => this.fail(error), complete: () => this.loading = false }); }
  post(): void { if (!this.id || this.difference !== 0) return; this.loading = true; this.api.post(this.id).subscribe({ next: response => { this.journal = response.data; this.success = 'Journal posted.'; }, error: error => this.fail(error), complete: () => this.loading = false }); }
  cancelDraft(): void { if (!this.id || !confirm('Cancel this draft journal?')) return; this.loading = true; this.api.cancel(this.id).subscribe({ next: () => this.back(), error: error => this.fail(error), complete: () => this.loading = false }); }
  accountText(line: any): string { return line.AccountCode ? `${line.AccountCode}${line.AccountName ? ' – ' + line.AccountName : ''}` : this.accountOptions.find(option => Number(option.Id) === Number(line.AccountHeadId))?.Text || String(line.AccountHeadId || '—'); }
  organisationText(): string { return this.organisationOptions.find(option => Number(option.Id) === Number(this.journal.OrganisationId))?.Text || String(this.journal.OrganisationId || '—'); }
  private load(): void { this.loading = true; this.api.detail(this.id!).subscribe({ next: response => { this.journal = response.data; this.loadLookups(this.journal.OrganisationId); }, error: error => this.fail(error), complete: () => this.loading = false }); }
  private reset(): void { if (this.id) this.load(); else this.journal = this.newJournal(); this.error = ''; }
  private loadLookups(organisationId?: number): void { this.lookup.getOrganisationOptions(organisationId || this.journal.OrganisationId).subscribe({ next: options => this.organisationOptions = options, error: () => this.organisationOptions = [] }); this.lookup.getEntityLookupOptions('journal-accounts').subscribe({ next: options => this.accountOptions = options, error: () => this.accountOptions = [] }); }
  private fail(error: any): void { this.loading = false; this.error = error?.error?.message || 'The accounting request could not be completed.'; }
}
