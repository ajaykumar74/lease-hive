import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { AccountingJournalsService } from './accounting-journals.service';

@Component({
    selector: 'app-accounting-journals',
    templateUrl: './accounting-journals.component.html',
    styleUrls: ['./accounting-journals.component.scss'],
    standalone: false
})

/** Displays accounting journal entries and manages accounting posting rules. */
export class AccountingJournalsComponent implements OnInit {
    loading = false;
    error = '';
    journals: any[] = [];
    rules: any[] = [];
    filters: any = {};
    searchTerm = '';
    rule: any = this.newRule();
    organisationOptions: ISelectItem[] = [];
    permission = { CanCreate: true, CanUpdate: true };

    constructor(
        private api: AccountingJournalsService,
        private lookup: LoggedInUserService,
        private router: Router
    ) {}

    /** True when the current route renders the posting-rules workspace. */
    get rulesMode(): boolean {
        return this.router.url.includes('posting-rules');
    }

    /** Filters journal entries by the fields shown in the journal list. */
    get filteredJournals(): any[] {
        const term = this.searchTerm.trim().toLowerCase();

        return !term
            ? this.journals
            : this.journals.filter((journal) => ['JournalNumber', 'VoucherType', 'PostingStatus', 'Narration', 'SourceTransactionReference'].map((field) => String(journal[field] ?? '').toLowerCase()).some((value) => value.includes(term)));
    }

    /** Loads route-specific accounting data and organisation choices. */
    ngOnInit(): void {
        this.loadOrganisationOptions();
        this.rulesMode ? this.loadRules() : this.load();
    }

    /** Creates a posting rule with safe default values. */
    newRule(): any {
        return {
            VoucherType: 'JOURNAL',
            DebitCreditIndicator: 'DEBIT',
            AmountSource: 'AMOUNT',
            EffectiveFrom: new Date().toISOString().slice(0, 10),
            RecordStatus: 'Active'
        };
    }

    /** Loads journal entries using the current filter values. */
    load(): void {
        this.loading = true;
        this.error = '';

        this.api.list(this.filters).subscribe({
            next: (response) => {
                this.journals = response.data || [];
                this.loading = false;
            },
            error: (error) => this.fail(error)
        });
    }

    /** Loads the accounting posting rules. */
    loadRules(): void {
        this.loading = true;

        this.api.rules().subscribe({
            next: (response) => {
                this.rules = response.data || [];
                this.loading = false;
            },
            error: (error) => this.fail(error)
        });
    }

    /** Opens the selected journal entry in view mode. */
    view(row: any): void {
        this.router.navigate(['/billing-finance/accounting/journal-entries/view', row.Id]);
    }

    /** Opens the selected draft journal entry in edit mode. */
    edit(row: any): void {
        this.router.navigate(['/billing-finance/accounting/journal-entries/edit', row.Id]);
    }

    /** Opens the journal entry creation page. */
    create(): void {
        this.router.navigate(['/billing-finance/accounting/journal-entries/create']);
    }

    /** Prompts for a reversal reason and reverses the selected posted journal. */
    reverse(row: any): void {
        const reason = window.prompt('Reversal reason');

        if (reason) {
            this.api.reverse(row.Id, new Date().toISOString().slice(0, 10), reason).subscribe({
                next: () => this.load(),
                error: (error) => this.fail(error)
            });
        }
    }

    /** Draft journals are the only entries that can be edited. */
    canEdit(row: any): boolean {
        return row.PostingStatus === 'DRAFT';
    }

    /** Posted journals are the only entries that can be reversed. */
    canReverse(row: any): boolean {
        return row.PostingStatus === 'POSTED';
    }

    /** Clears the client-side journal search text. */
    clearSearch(): void {
        this.searchTerm = '';
    }

    /** Handles toolbar actions for creating journals or refreshing the list. */
    onOptionItemClicked(action: string): void {
        if (action === 'Create') this.create();
        if (action === 'Refresh') this.load();
    }

    /** Copies a posting rule into the edit form. */
    editRule(row: any): void {
        this.rule = { ...row };
    }

    /** Saves the current posting rule and resets the form. */
    saveRule(): void {
        this.loading = true;

        this.api.saveRule(this.rule).subscribe({
            next: () => {
                this.rule = this.newRule();
                this.loadRules();
            },
            error: (error) => this.fail(error)
        });
    }

    /** Loads organisation choices for journal and filter selection. */
    private loadOrganisationOptions(): void {
        this.lookup.getOrganisationOptions(this.filters.organisationId).subscribe({
            next: (options) => (this.organisationOptions = options),
            error: () => (this.organisationOptions = [])
        });
    }

    /** Stores a service error in a user-readable format and ends loading. */
    private fail(error: any): void {
        this.loading = false;
        this.error = error?.error?.message || 'The accounting request could not be completed.';
    }
}
