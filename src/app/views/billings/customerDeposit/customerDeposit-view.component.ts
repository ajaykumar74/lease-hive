import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

import { IPermission } from '@/shared/IPermission';
import { SpinnerComponent } from '@/shared/spinner.component';
import { MessageService } from 'primeng/api';
import { MessageComponent } from '@/shared/message.component';

import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { CustomerDepositService } from './customerDeposit.service';
import { ICustomerDeposit } from './customerDeposit';

interface SecurityDepositBalance {
    CollectedAmount: number;
    AdjustedAmount: number;
    RefundedAmount: number;
    AvailableAmount: number;
}
interface SecurityDepositHistory {
    Id: number;
    TransactionType: string;
    TransactionDate: string;
    Amount: number;
    PostingStatus: string;
    JournalId?: number;
    FailureReason?: string;
}

@Component({
    templateUrl: './customerDeposit-view.component.html',
    standalone: false,
    providers: [MessageService]
})
export class CustomerDepositViewComponent implements OnInit {
    selectedId: number;
    isLoading: boolean = false;
    permission = { CanCreate: true } as IPermission;
    customerDeposit: ICustomerDeposit = {} as ICustomerDeposit;
    Caption: string = 'Loading...';
    accountingBalance: SecurityDepositBalance | null = null;
    accountingHistory: SecurityDepositHistory[] = [];
    transactionAmount: number | null = null;
    transactionType: 'collections' | 'refunds' | 'adjustments' = 'collections';
    isPostingTransaction = false;

    constructor(
        private router: Router,
        private activatedRouter: ActivatedRoute,
        private customerDepositService: CustomerDepositService,
        private _location: Location,
        private loggedInUserService: LoggedInUserService
    ) {}

    @ViewChild(SpinnerComponent) spinner: SpinnerComponent;
    @ViewChild(MessageComponent) messageService: MessageComponent;

    ngOnInit(): void {
        this.selectedId = this.activatedRouter.snapshot.params['id'];
    }

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.loadUI();
        }, 1000);
    }

    loadUI(): void {
        this.isLoading = true;
        this.spinner.show();
        this.customerDepositService.getById(this.selectedId).subscribe({
            next: (data) => {
                this.customerDeposit = data.data;
                this.permission = data.permission;
                this.populateUI(this.customerDeposit);
                this.loadAccountingLedger();
            },
            error: (err) => {},
            complete: () => {
                this.spinner.hide();
                this.isLoading = false;
            }
        });
    }

    populateUI(obj: ICustomerDeposit): void {
        this.Caption = 'CustomerDeposit Details #' + obj.Id;
    }

    loadAccountingLedger(): void {
        if (!this.customerDeposit?.CustomerPartyId || !this.customerDeposit?.LeaseContractId) return;
        const customerPartyId = this.customerDeposit.CustomerPartyId;
        const leaseContractId = this.customerDeposit.LeaseContractId;
        this.customerDepositService.getAccountingBalance(customerPartyId, leaseContractId, this.customerDeposit.CurrencyCode || 'INR').subscribe({ next: (response) => (this.accountingBalance = response?.data || null) });
        this.customerDepositService.getAccountingHistory(customerPartyId, leaseContractId).subscribe({ next: (response) => (this.accountingHistory = response?.data || []) });
    }

    postAccountingTransaction(): void {
        if (!this.permission?.CanUpdate || this.isPostingTransaction || !this.transactionAmount || this.transactionAmount <= 0) {
            this.messageService?.showError('Enter a positive amount and ensure you have update permission.');
            return;
        }
        this.isPostingTransaction = true;
        const payload = {
            OrganisationId: this.customerDeposit.BillingOrganisationId,
            CustomerPartyId: this.customerDeposit.CustomerPartyId,
            LeaseContractId: this.customerDeposit.LeaseContractId,
            TransactionDate: new Date().toISOString().slice(0, 10),
            CurrencyCode: this.customerDeposit.CurrencyCode || 'INR',
            Amount: this.transactionAmount,
            IdempotencyKey: this.newRequestId(),
            Reference: `Customer deposit #${this.customerDeposit.Id}`
        };
        this.customerDepositService.postAccountingTransaction(this.transactionType, payload).subscribe({
            next: () => {
                this.messageService?.showSuccess('Security deposit transaction posted.');
                this.transactionAmount = null;
                this.loadAccountingLedger();
            },
            error: (error) => this.messageService?.showError((error as any)?.error?.message || (error as any)?.error?.ErrorMessage || 'The security deposit transaction could not be posted.'),
            complete: () => (this.isPostingTransaction = false)
        });
    }

    private newRequestId(): string {
        return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    onOptionItemClicked(key: string): void {
        if (key == 'Create') {
            this.router.navigate(['/billing-finance/deposits/create']);
        } else if (key == 'Refresh') {
            this.loadUI();
        }
    }
}
