import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class FinancialAdjustmentNotesService {
  private readonly url: string;
  constructor(private http: HttpClient, private base: BaseService) { this.url = `${base.C_APP_URL}/finance/adjustment-notes`; }
  list(filters: any) { const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v).map(([k, v]) => [k, String(v)])); return this.http.get<any>(`${this.url}${query.size ? '?' + query : ''}`, { headers: this.base.getHeaders() }); }
  get(id: number) { return this.http.get<any>(`${this.url}/${id}`, { headers: this.base.getHeaders() }); }
  related(sourceTransactionType: string, sourceTransactionReference: string) { const query = new URLSearchParams({ sourceTransactionType, sourceTransactionReference }); return this.http.get<any>(`${this.url}/related?${query}`, { headers: this.base.getHeaders() }); }
  create(note: any) {
    // Keep this as an explicit JSON document: the finance API's request binder
    // must receive a body even when invoice-context controls are disabled.
    return this.http.post<any>(this.url, JSON.stringify(note ?? {}), { headers: this.base.getHeaders() });
  }
  update(id: number, note: any) { return this.http.put<any>(`${this.url}/${id}`, note, { headers: this.base.getHeaders() }); }
  submit(id: number) { return this.http.post<any>(`${this.url}/${id}/submit`, {}, { headers: this.base.getHeaders() }); }
  approve(id: number) { return this.http.post<any>(`${this.url}/${id}/approve`, {}, { headers: this.base.getHeaders() }); }
  reject(id: number, reason: string) { return this.http.post<any>(`${this.url}/${id}/reject`, { reason }, { headers: this.base.getHeaders() }); }
  issue(id: number) { return this.http.post<any>(`${this.url}/${id}/issue`, {}, { headers: this.base.getHeaders() }); }
  settle(id: number, settlement: any) { return this.http.post<any>(`${this.url}/${id}/settlements`, settlement, { headers: this.base.getHeaders() }); }
  reverse(id: number, request: any) { return this.http.post<any>(`${this.url}/${id}/reverse`, request, { headers: this.base.getHeaders() }); }
}
