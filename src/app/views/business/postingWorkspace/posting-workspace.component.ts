import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountingJournalsService } from '@/views/accountingJournals/accounting-journals.service';

type PostingView = 'workbench' | 'exceptions' | 'history';
@Component({ selector: 'app-posting-workspace', standalone: false, templateUrl: './posting-workspace.component.html', styleUrl: './posting-workspace.component.scss' })
export class PostingWorkspaceComponent implements OnInit {
    view: PostingView = 'workbench';
    history: any[] = []; historyLoading = false; historyError = '';
    readonly content: Record<PostingView, { title: string; description: string; icon: string }> = {
        workbench: { title: 'Posting Workbench', description: 'Select approved finance documents and create their accounting journal entries.', icon: 'pi-send' },
        exceptions: { title: 'Posting Exceptions', description: 'Resolve missing mappings or tax details, then retry failed posting items.', icon: 'pi-exclamation-triangle' },
        history: { title: 'Posting History', description: 'Review a read-only audit trail of posted documents and resulting journals.', icon: 'pi-history' }
    };
    constructor(private readonly route: ActivatedRoute, private readonly router: Router, private readonly journals: AccountingJournalsService) { }
    ngOnInit(): void { this.route.data.subscribe(data => { this.view = (data['postingView'] as PostingView) || this.viewFromUrl(); if (this.view === 'history') this.loadHistory(); }); }
    navigate(view: PostingView): void { const paths: Record<PostingView, string> = { workbench: 'posting', exceptions: 'posting-exceptions', history: 'posting-history' }; this.router.navigate(['/billing-finance/accounting', paths[view]]); }
    openJournals(): void { this.router.navigate(['/billing-finance/accounting/journal-entries']); }
    loadHistory(): void { this.historyLoading = true; this.historyError = ''; this.journals.list({}).subscribe({ next: response => { this.history = (response?.data || []).filter((journal: any) => ['POSTED', 'REVERSED'].includes(String(journal.PostingStatus || '').toUpperCase())); this.historyLoading = false; }, error: error => { this.history = []; this.historyError = error?.error?.message || 'Unable to load posted journals.'; this.historyLoading = false; } }); }
    get postedToday(): number { const today = new Date().toISOString().slice(0, 10); return this.history.filter(journal => String(journal.PostingStatus).toUpperCase() === 'POSTED' && String(journal.PostingDate || '').slice(0, 10) === today).length; }
    get reversedToday(): number { const today = new Date().toISOString().slice(0, 10); return this.history.filter(journal => String(journal.PostingStatus).toUpperCase() === 'REVERSED' && String(journal.PostingDate || '').slice(0, 10) === today).length; }
    amount(value: unknown): string { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(Number(value || 0)); }
    date(value: unknown): string { const date = value ? new Date(String(value)) : null; return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'; }
    private viewFromUrl(): PostingView { return this.router.url.endsWith('posting-exceptions') ? 'exceptions' : this.router.url.endsWith('posting-history') ? 'history' : 'workbench'; }
}
