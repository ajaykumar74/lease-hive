import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { AccountingJournalsService } from './accounting-journals.service';

@Component({ selector: 'app-accounting-journals', templateUrl: './accounting-journals.component.html', styleUrls: ['./accounting-journals.component.scss'], standalone: false })
export class AccountingJournalsComponent implements OnInit {
  loading = false; error = ''; journals: any[] = []; rules: any[] = []; filters: any = {}; searchTerm = ''; rule: any = this.newRule();
  organisationOptions: ISelectItem[] = []; permission = { CanCreate: true, CanUpdate: true };
  constructor(private api: AccountingJournalsService, private lookup: LoggedInUserService, private router: Router) {}
  get rulesMode(): boolean { return this.router.url.includes('posting-rules'); }
  get filteredJournals(): any[] { const term = this.searchTerm.trim().toLowerCase(); return !term ? this.journals : this.journals.filter(journal => ['JournalNumber', 'VoucherType', 'PostingStatus', 'Narration', 'SourceTransactionReference'].map(field => String(journal[field] ?? '').toLowerCase()).some(value => value.includes(term))); }
  ngOnInit(): void { this.loadOrganisationOptions(); this.rulesMode ? this.loadRules() : this.load(); }
  newRule(): any { return { VoucherType: 'JOURNAL', DebitCreditIndicator: 'DEBIT', AmountSource: 'AMOUNT', EffectiveFrom: new Date().toISOString().slice(0, 10), RecordStatus: 'Active' }; }
  load(): void { this.loading = true; this.error = ''; this.api.list(this.filters).subscribe({ next: response => { this.journals = response.data || []; this.loading = false; }, error: error => this.fail(error) }); }
  loadRules(): void { this.loading = true; this.api.rules().subscribe({ next: response => { this.rules = response.data || []; this.loading = false; }, error: error => this.fail(error) }); }
  view(row: any): void { this.router.navigate(['/billing-finance/accounting/journal-entries/view', row.Id]); }
  edit(row: any): void { this.router.navigate(['/billing-finance/accounting/journal-entries/edit', row.Id]); }
  create(): void { this.router.navigate(['/billing-finance/accounting/journal-entries/create']); }
  reverse(row: any): void { const reason = window.prompt('Reversal reason'); if (reason) this.api.reverse(row.Id, new Date().toISOString().slice(0, 10), reason).subscribe({ next: () => this.load(), error: error => this.fail(error) }); }
  canEdit(row: any): boolean { return row.PostingStatus === 'DRAFT'; }
  canReverse(row: any): boolean { return row.PostingStatus === 'POSTED'; }
  clearSearch(): void { this.searchTerm = ''; }
  onOptionItemClicked(action: string): void { if (action === 'Create') this.create(); if (action === 'Refresh') this.load(); }
  editRule(row: any): void { this.rule = { ...row }; }
  saveRule(): void { this.loading = true; this.api.saveRule(this.rule).subscribe({ next: () => { this.rule = this.newRule(); this.loadRules(); }, error: error => this.fail(error) }); }
  private loadOrganisationOptions(): void { this.lookup.getOrganisationOptions(this.filters.organisationId).subscribe({ next: options => this.organisationOptions = options, error: () => this.organisationOptions = [] }); }
  private fail(error: any): void { this.loading = false; this.error = error?.error?.message || 'The accounting request could not be completed.'; }
}
