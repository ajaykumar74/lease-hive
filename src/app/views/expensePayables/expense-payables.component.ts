import { Component } from '@angular/core';
import { ExpensePayablesService } from './expense-payables.service';

@Component({ selector: 'app-expense-payables', templateUrl: './expense-payables.component.html', standalone: false })
export class ExpensePayablesComponent {
    error = ''; success = ''; entries: any[] = [];
    payment: any = { OrganisationId: null, PartyId: null, BankAccountHeadId: null, PaymentDate: new Date().toISOString().slice(0, 10), CurrencyCode: 'INR', ExchangeRate: 1, PaymentReference: '', IdempotencyKey: crypto.randomUUID(), Allocations: [{ AccountsPayableId: null, Amount: null }] };
    lookup: any = { sourceTransactionType: 'SupplierInvoice', sourceTransactionReference: '' };
    constructor(private readonly api: ExpensePayablesService) {}
    addAllocation() { this.payment.Allocations.push({ AccountsPayableId: null, Amount: null }); }
    confirm() { this.error = ''; this.api.confirm(this.payment).subscribe({ next: r => { this.success = `Payment ${r.data.PaymentNumber} confirmed.`; this.lookup = { sourceTransactionType: 'OutgoingPayment', sourceTransactionReference: r.data.PaymentNumber }; this.loadEntries(); this.payment.IdempotencyKey = crypto.randomUUID(); }, error: e => this.error = e?.error?.message || e?.error || 'Payment confirmation failed.' }); }
    loadEntries() { this.error = ''; this.api.entries(this.lookup.sourceTransactionType, this.lookup.sourceTransactionReference).subscribe({ next: r => this.entries = r.data || [], error: e => this.error = e?.error?.message || 'Could not load accounting entries.' }); }
}
