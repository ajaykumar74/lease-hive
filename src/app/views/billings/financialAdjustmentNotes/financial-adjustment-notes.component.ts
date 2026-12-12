import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FinancialAdjustmentNotesService } from './financial-adjustment-notes.service';

@Component({ selector: 'app-financial-adjustment-notes', templateUrl: './financial-adjustment-notes.component.html', styleUrls: ['./financial-adjustment-notes.component.scss'], standalone: false })
export class FinancialAdjustmentNotesComponent implements OnInit {
  loading = false;
  error = '';
  notes: any[] = [];
  filters: any = {};
  searchTerm = '';
  permission = { CanCreate: true };

  constructor(private api: FinancialAdjustmentNotesService, private router: Router, private route: ActivatedRoute) {}

  get mode(): string { return this.router.url.includes('credit-notes') ? 'CREDIT' : this.router.url.includes('expense-recoveries') ? 'RECOVERY' : 'DEBIT'; }
  get title(): string { return this.mode === 'RECOVERY' ? 'Expense Recoveries' : `${this.mode[0]}${this.mode.slice(1).toLowerCase()} Notes`; }
  get filteredNotes(): any[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.notes;
    return this.notes.filter(note => ['adjustmentNumber', 'partyRole', 'partyId', 'reasonCode', 'approvalStatus', 'settlementStatus']
      .map(field => String(this.value(note, field) ?? '').toLowerCase()).some(value => value.includes(term)));
  }

  ngOnInit(): void {
    this.filters.documentKind = this.mode === 'CREDIT' ? 'CREDIT' : 'DEBIT';
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.list(this.filters).subscribe({
      next: response => { this.notes = response.data || []; this.loading = false; },
      error: error => { this.error = error?.error?.message || 'The financial adjustment notes could not be loaded.'; this.loading = false; }
    });
  }

  view(row: any): void { this.router.navigate(['view', this.id(row)], { relativeTo: this.route }); }
  edit(row: any): void { this.router.navigate(['edit', this.id(row)], { relativeTo: this.route }); }
  canEdit(row: any): boolean { return this.value(row, 'approvalStatus') === 'DRAFT' && this.value(row, 'postingStatus') !== 'POSTED'; }
  onSearch(): void { /* Results are filtered locally from the loaded finance-note list. */ }
  clearSearch(): void { this.searchTerm = ''; }
  onOptionItemClicked(action: string): void {
    if (action === 'Create') this.create();
    if (action === 'Refresh') this.load();
  }

  create(): void { this.router.navigate(['create'], { relativeTo: this.route }); }
  id(row: any): number { return this.value(row, 'id'); }
  value(row: any, name: string): any { return row[name] ?? row[name[0].toUpperCase() + name.slice(1)]; }
}
