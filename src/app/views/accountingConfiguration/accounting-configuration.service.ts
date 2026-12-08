import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseService } from '@/shared/IBaseService';

@Injectable({ providedIn: 'root' })
export class AccountingConfigurationService {
    private readonly url: string;
    constructor(private http: HttpClient, private base: BaseService) { this.url = `${base.C_APP_URL}/accounting-configuration`; }
    get() { return this.http.get<any>(this.url, { headers: this.base.getHeaders() }); }
    initializeDefaults() { return this.http.post<any>(`${this.url}/initialize-defaults`, {}, { headers: this.base.getHeaders() }); }
    saveGroup(value: any) { return value.Id ? this.http.put<any>(`${this.url}/account-groups/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/account-groups`, value, { headers: this.base.getHeaders() }); }
    saveHead(value: any) { return value.Id ? this.http.put<any>(`${this.url}/account-heads/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/account-heads`, value, { headers: this.base.getHeaders() }); }
    saveMapping(value: any) { return value.Id ? this.http.put<any>(`${this.url}/default-account-mappings/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(`${this.url}/default-account-mappings`, value, { headers: this.base.getHeaders() }); }
}
