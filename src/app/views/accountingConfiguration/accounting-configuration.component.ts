import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountingConfigurationService } from './accounting-configuration.service';

const types = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];
@Component({ selector: 'app-accounting-configuration', templateUrl: './accounting-configuration.component.html', styleUrls: ['./accounting-configuration.component.scss'], standalone: false })
export class AccountingConfigurationComponent implements OnInit {
    accountTypes = types;
    activeTab = 'groups'; loading = false; error = ''; message = '';
    data: any = { AccountGroups: [], AccountHeads: [], DefaultAccountMappings: [] };
    group: any = this.newGroup(); head: any = this.newHead(); mapping: any = this.newMapping();
    constructor(private api: AccountingConfigurationService, private route: ActivatedRoute, private router: Router) {}
    ngOnInit(): void { this.activeTab = this.route.snapshot.data['tab'] || (this.router.url.includes('account-heads') ? 'heads' : this.router.url.includes('default-account-mapping') ? 'defaults' : 'groups'); this.load(); }
    load(): void { this.loading = true; this.api.get().subscribe({ next: r => { this.data = r.data; this.loading = false; }, error: e => this.fail(e) }); }
    initialize(): void { this.loading = true; this.api.initializeDefaults().subscribe({ next: () => { this.message = 'Default accounts are ready.'; this.load(); }, error: e => this.fail(e) }); }
    editGroup(row: any): void { this.group = { ...row }; this.activeTab = 'groups'; }
    editHead(row: any): void { this.head = { ...row }; this.activeTab = 'heads'; }
    editMapping(row: any): void { this.mapping = { ...row }; this.activeTab = 'defaults'; }
    saveGroup(): void { this.save(this.api.saveGroup(this.group), () => this.group = this.newGroup()); }
    saveHead(): void { this.save(this.api.saveHead(this.head), () => this.head = this.newHead()); }
    saveMapping(): void { this.save(this.api.saveMapping(this.mapping), () => this.mapping = this.newMapping()); }
    private save(request: any, reset: () => void): void { this.loading = true; this.error = ''; request.subscribe({ next: () => { reset(); this.message = 'Saved.'; this.load(); }, error: (e: any) => this.fail(e) }); }
    private fail(e: any): void { this.loading = false; this.error = e?.error?.message || 'The accounting configuration could not be saved.'; }
    private newGroup() { return { Code: '', Name: '', ParentAccountGroupId: null, AccountType: 'ASSET', Description: '', RecordStatus: 'Active' }; }
    private newHead() { return { AccountCode: '', AccountName: '', AccountGroupId: null, AccountType: 'ASSET', AccountSubType: '', Description: '', IsControlAccount: false, IsPostingAllowed: true, RecordStatus: 'Active' }; }
    private newMapping() { return { AccountPurpose: '', AccountHeadId: null, ExpectedAccountType: 'ASSET', RecordStatus: 'Active' }; }
}
