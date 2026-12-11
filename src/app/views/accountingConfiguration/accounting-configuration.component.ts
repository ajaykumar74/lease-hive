import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountingConfigurationService } from './accounting-configuration.service';

const types = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];
const referenceTypes = ['ACCOUNT_HEAD', 'ACCOUNT_GROUP', 'PARTY', 'ORGANISATION', 'VOUCHER_TYPE', 'TAX_COMPONENT', 'CURRENCY', 'COST_CENTRE'];
@Component({ selector: 'app-accounting-configuration', templateUrl: './accounting-configuration.component.html', styleUrls: ['./accounting-configuration.component.scss'], standalone: false })
export class AccountingConfigurationComponent implements OnInit {
    accountTypes = types;
    referenceTypes = referenceTypes;
    activeTab = 'groups'; loading = false; error = ''; message = '';
    data: any = { AccountGroups: [], AccountHeads: [], DefaultAccountMappings: [] };
    group: any = this.newGroup(); head: any = this.newHead(); mapping: any = this.newMapping();
    providers: any[] = []; integrations: any[] = []; externalMappings: any[] = []; syncHistory: any[] = []; readiness: any = null;
    integration: any = this.newIntegration(); externalMapping: any = this.newExternalMapping(); selectedIntegrationId: number | null = null;
    constructor(private api: AccountingConfigurationService, private route: ActivatedRoute, private router: Router) {}
    ngOnInit(): void { this.activeTab = this.route.snapshot.data['tab'] || (this.router.url.includes('external-accounting-integration') ? 'integrations' : this.router.url.includes('account-heads') ? 'heads' : this.router.url.includes('default-account-mapping') ? 'defaults' : 'groups'); this.load(); this.loadIntegrations(); }
    load(): void { this.loading = true; this.api.get().subscribe({ next: r => { this.data = r.data; this.loading = false; }, error: e => this.fail(e) }); }
    loadIntegrations(): void { this.api.getIntegrationProviders().subscribe({ next: p => { this.providers = p.data || []; }, error: e => this.fail(e) }); this.api.getIntegrations().subscribe({ next: r => { this.integrations = r.data || []; if (this.selectedIntegrationId) this.selectIntegration(this.selectedIntegrationId); }, error: e => this.fail(e) }); }
    initialize(): void { this.loading = true; this.api.initializeDefaults().subscribe({ next: () => { this.message = 'Default accounts are ready.'; this.load(); }, error: e => this.fail(e) }); }
    editGroup(row: any): void { this.group = { ...row }; this.activeTab = 'groups'; }
    editHead(row: any): void { this.head = { ...row }; this.activeTab = 'heads'; }
    startNewHead(): void { this.head = this.newHead(); this.error = ''; this.message = ''; }
    editMapping(row: any): void { this.mapping = { ...row }; this.activeTab = 'defaults'; }
    saveGroup(): void { this.save(this.api.saveGroup(this.group), () => this.group = this.newGroup()); }
    saveHead(): void { this.save(this.api.saveHead(this.head), () => this.head = this.newHead()); }
    saveMapping(): void { this.save(this.api.saveMapping(this.mapping), () => this.mapping = this.newMapping()); }
    editIntegration(row: any): void { this.integration = { ...row, SecureCredentialReference: '' }; this.selectedIntegrationId = row.Id; this.activeTab = 'integrations'; this.selectIntegration(row.Id); }
    saveIntegration(): void { this.save(this.api.saveIntegration(this.integration), () => { this.integration = this.newIntegration(); this.loadIntegrations(); }); }
    selectIntegration(id: number | null): void { this.selectedIntegrationId = id; this.externalMapping = this.newExternalMapping(); this.readiness = null; this.externalMappings = []; this.syncHistory = []; if (!id) return; this.api.getExternalMappings(id).subscribe({ next: r => this.externalMappings = r.data || [], error: e => this.fail(e) }); this.api.getIntegrationReadiness(id).subscribe({ next: r => this.readiness = r.data, error: e => this.fail(e) }); this.api.getSynchronizationHistory(id).subscribe({ next: r => this.syncHistory = r.data || [], error: e => this.fail(e) }); }
    editExternalMapping(row: any): void { this.externalMapping = { ...row }; this.activeTab = 'external-mappings'; }
    saveExternalMapping(): void { if (!this.selectedIntegrationId) { this.error = 'Select an integration configuration first.'; return; } this.externalMapping.IntegrationConfigurationId = this.selectedIntegrationId; this.save(this.api.saveExternalReferenceMapping(this.externalMapping), () => { this.externalMapping = this.newExternalMapping(); this.selectIntegration(this.selectedIntegrationId); }); }
    private save(request: any, reset: () => void): void { this.loading = true; this.error = ''; request.subscribe({ next: () => { reset(); this.message = 'Saved.'; this.load(); }, error: (e: any) => this.fail(e) }); }
    private fail(e: any): void { this.loading = false; this.error = e?.error?.message || 'The accounting configuration could not be saved.'; }
    private newGroup() { return { Code: '', Name: '', ParentAccountGroupId: null, AccountType: 'ASSET', Description: '', RecordStatus: 'Active' }; }
    private newHead() { return { AccountCode: '', AccountName: '', AccountGroupId: null, AccountType: 'ASSET', AccountSubType: '', Description: '', IsControlAccount: false, IsPostingAllowed: true, RecordStatus: 'Active' }; }
    private newMapping() { return { AccountPurpose: '', AccountHeadId: null, ExpectedAccountType: 'ASSET', RecordStatus: 'Active' }; }
    private newIntegration() { return { OrganisationId: null, IntegrationName: '', AccountingProviderId: null, ExternalCompanyIdentifier: '', ExternalCompanyName: '', Endpoint: '', AuthenticationType: '', SecureCredentialReference: '', IntegrationMode: 'MANUAL', SynchronizationDirection: 'OUTBOUND', RecordStatus: 'Active' }; }
    private newExternalMapping() { return { ReferenceType: 'ACCOUNT_HEAD', InternalReference: '', InternalReferenceName: '', ExternalReference: '', ExternalReferenceCode: '', ExternalReferenceName: '', RecordStatus: 'Active' }; }
}
