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
    getIntegrationProviders() { return this.http.get<any>(`${this.base.C_APP_URL}/external-accounting-integrations/providers`, { headers: this.base.getHeaders() }); }
    getIntegrations() { return this.http.get<any>(`${this.base.C_APP_URL}/external-accounting-integrations/configurations`, { headers: this.base.getHeaders() }); }
    saveIntegration(value: any) { const url = `${this.base.C_APP_URL}/external-accounting-integrations/configurations`; return value.Id ? this.http.put<any>(`${url}/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(url, value, { headers: this.base.getHeaders() }); }
    getExternalMappings(configurationId: number) { return this.http.get<any>(`${this.base.C_APP_URL}/external-accounting-integrations/configurations/${configurationId}/mappings`, { headers: this.base.getHeaders() }); }
    saveExternalReferenceMapping(value: any) { const url = `${this.base.C_APP_URL}/external-accounting-integrations/mappings`; return value.Id ? this.http.put<any>(`${url}/${value.Id}`, value, { headers: this.base.getHeaders() }) : this.http.post<any>(url, value, { headers: this.base.getHeaders() }); }
    getIntegrationReadiness(configurationId: number) { return this.http.get<any>(`${this.base.C_APP_URL}/external-accounting-integrations/configurations/${configurationId}/readiness`, { headers: this.base.getHeaders() }); }
    getSynchronizationHistory(configurationId: number) { return this.http.get<any>(`${this.base.C_APP_URL}/external-accounting-integrations/configurations/${configurationId}/synchronization-history`, { headers: this.base.getHeaders() }); }
}
