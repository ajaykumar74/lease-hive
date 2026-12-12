import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ISelectItem } from '../../shared/ISelectItem';
import { LoggedInUserService } from '../../shared/LoggedInUserService';
import { ExpensePayablesService } from './expense-payables.service';

@Component({ selector: 'app-expense-payables', templateUrl: './expense-payables.component.html', styleUrl: './expense-payables.component.scss', standalone: false })
export class ExpensePayablesComponent implements OnInit {
    error = ''; success = ''; entries: any[] = [];
    context = { title: 'Supplier Payables', description: 'Confirm supplier payments against approved payable records.', partyLabel: 'Supplier', partyLookupType: 'supplier-parties', type: 'SupplierInvoice' };
    payment: any = { OrganisationId: null, PartyId: null, BankAccountHeadId: null, PaymentDate: new Date().toISOString().slice(0, 10), CurrencyCode: 'INR', ExchangeRate: 1, PaymentReference: '', IdempotencyKey: crypto.randomUUID(), Allocations: [{ AccountsPayableId: null, Amount: null }] };
    lookup: any = { sourceTransactionType: 'SupplierInvoice', sourceTransactionReference: '' };
    organisationOptions: ISelectItem[] = []; partyOptions: ISelectItem[] = []; currencyOptions: ISelectItem[] = [];
    bankAccountOptions: any[] = []; payableOptions: any[] = [];
    readonly sourceTypeOptions = [
        { Text: 'Supplier invoice', Value: 'SupplierInvoice' }, { Text: 'Outgoing payment', Value: 'OutgoingPayment' },
        { Text: 'Insurance policy', Value: 'InsurancePolicy' }, { Text: 'Maintenance work order', Value: 'MaintenanceWorkOrder' }
    ];

    constructor(private readonly api: ExpensePayablesService, private readonly route: ActivatedRoute, private readonly lookups: LoggedInUserService) {}

    ngOnInit(): void {
        this.route.data.subscribe(data => {
            const type = data['payableType'] || 'supplier';
            const contexts: any = {
                supplier: { title: 'Supplier Payables', description: 'Confirm supplier payments against approved payable records.', partyLabel: 'Supplier', partyLookupType: 'supplier-parties', type: 'SupplierInvoice' },
                serviceProvider: { title: 'Service Provider Payables', description: 'Confirm service-provider payments against approved payable records.', partyLabel: 'Service provider', partyLookupType: 'service-provider-parties', type: 'SupplierInvoice' },
                insurance: { title: 'Insurance Payables', description: 'Confirm insurer payments against approved payable records.', partyLabel: 'Insurer', partyLookupType: 'parties', type: 'InsurancePolicy' },
                outgoing: { title: 'Outgoing Payments', description: 'Create and confirm outgoing payments with payable allocations.', partyLabel: 'Payee', partyLookupType: 'parties', type: 'OutgoingPayment' }
            };
            this.context = contexts[type];
            this.lookup.sourceTransactionType = this.context.type;
            this.loadLookups();
        });
    }

    loadLookups(): void {
        forkJoin({
            organisations: this.lookups.getOrganisationOptions(this.payment.OrganisationId || undefined).pipe(catchError(() => of([]))),
            parties: this.lookups.getEntityLookupOptions(this.context.partyLookupType, this.payment.PartyId || undefined).pipe(catchError(() => of([])))
        }).subscribe(result => {
            this.organisationOptions = result.organisations;
            this.partyOptions = result.parties;
            this.currencyOptions = this.lookups.getPicklistOptions('CurrencyCode');
        });
        this.loadPaymentLookups();
    }

    loadPaymentLookups(): void {
        this.api.paymentLookups(this.payment.PartyId || undefined).subscribe({
            next: response => { this.bankAccountOptions = response.data?.BankAccounts || []; this.payableOptions = response.data?.OpenPayables || []; },
            error: () => { this.bankAccountOptions = []; this.payableOptions = []; }
        });
    }

    onPartyChange(): void { this.payment.Allocations = [{ AccountsPayableId: null, Amount: null }]; this.loadPaymentLookups(); }
    onPayableChange(allocation: any): void {
        const payable = this.payableOptions.find(option => Number(option.Id) === Number(allocation.AccountsPayableId));
        if (!payable) return;
        allocation.Amount = payable.OutstandingAmount;
        this.payment.CurrencyCode = payable.CurrencyCode || this.payment.CurrencyCode;
    }
    addAllocation(): void { this.payment.Allocations.push({ AccountsPayableId: null, Amount: null }); }
    removeAllocation(index: number): void { if (this.payment.Allocations.length > 1) this.payment.Allocations.splice(index, 1); }
    confirm(): void { this.error = ''; this.api.confirm(this.payment).subscribe({ next: r => { this.success = `Payment ${r.data.PaymentNumber} confirmed.`; this.lookup = { sourceTransactionType: 'OutgoingPayment', sourceTransactionReference: r.data.PaymentNumber }; this.loadEntries(); this.payment.IdempotencyKey = crypto.randomUUID(); }, error: e => this.error = e?.error?.message || e?.error || 'Payment confirmation failed.' }); }
    loadEntries(): void { this.error = ''; this.api.entries(this.lookup.sourceTransactionType, this.lookup.sourceTransactionReference).subscribe({ next: r => this.entries = r.data || [], error: e => this.error = e?.error?.message || 'Could not load accounting entries.' }); }
}
