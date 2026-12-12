import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class ExpensePayablesService {
    private readonly url: string;
    constructor(private readonly http: HttpClient, private readonly base: BaseService) { this.url = `${base.C_APP_URL}/finance/payables`; }
    confirm(payment: any) { return this.http.post<any>(`${this.url}/outgoing-payments/confirm`, payment, { headers: this.base.getHeaders() }); }
    paymentLookups(partyId?: number) { return this.http.get<any>(`${this.url}/payment-lookups`, { params: partyId ? { partyId } : {}, headers: this.base.getHeaders() }); }
    reverse(id: number, date: string, reason: string) { return this.http.post(`${this.url}/outgoing-payments/${id}/reverse?reversalDate=${encodeURIComponent(date)}&reason=${encodeURIComponent(reason)}`, {}, { headers: this.base.getHeaders() }); }
    entries(sourceTransactionType: string, sourceTransactionReference: string) { return this.http.get<any>(`${this.url}/accounting-entries?sourceTransactionType=${encodeURIComponent(sourceTransactionType)}&sourceTransactionReference=${encodeURIComponent(sourceTransactionReference)}`, { headers: this.base.getHeaders() }); }
}
