import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseService } from '@/shared/IBaseService';
@Injectable({ providedIn: 'root' })
export class AccountingJournalsService {
  private readonly url: string;
  constructor(private http: HttpClient, private base: BaseService) { this.url = `${base.C_APP_URL}/accounting/journals`; }
  list(filters: any) { const query = new URLSearchParams(Object.entries(filters || {}).filter(([,v]) => v !== null && v !== undefined && v !== '').map(([k,v]) => [k, String(v)])); return this.http.get<any>(`${this.url}${query.size ? '?' + query : ''}`, { headers: this.base.getHeaders() }); }
  detail(id: number) { return this.http.get<any>(`${this.url}/${id}`, { headers: this.base.getHeaders() }); }
  saveDraft(journal: any) { return journal.Id ? this.http.put<any>(`${this.url}/drafts/${journal.Id}`, journal, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/drafts`, journal, { headers: this.base.getHeaders() }); }
  post(id: number) { return this.http.post<any>(`${this.url}/${id}/post`, {}, { headers: this.base.getHeaders() }); }
  cancel(id: number) { return this.http.post<any>(`${this.url}/${id}/cancel`, {}, { headers: this.base.getHeaders() }); }
  reverse(id: number, postingDate: string, reason: string) { return this.http.post<any>(`${this.url}/${id}/reverse`, { postingDate, reason }, { headers: this.base.getHeaders() }); }
  rules() { return this.http.get<any>(`${this.url}/posting-rules`, { headers: this.base.getHeaders() }); }
  saveRule(rule: any) { return rule.Id ? this.http.put<any>(`${this.url}/posting-rules/${rule.Id}`, rule, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/posting-rules`, rule, { headers: this.base.getHeaders() }); }
}
