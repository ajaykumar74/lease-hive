import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PermissionService } from '@/shared/security/permission.service';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ProfitabilityDetailComponent } from './profitability-detail.component';
import { ProfitabilityService, ProfitabilitySnapshot } from './profitability.service';

@Component({ standalone:true, imports:[CommonModule,RouterModule,CurrencyPipe,TableModule,TagModule,ProfitabilityDetailComponent], template:`<app-profitability-detail entityType="contract" [entityId]="contractId" [canManage]="canManage"></app-profitability-detail><section class="card mx-3 mb-3"><h3>Asset profitability breakdown</h3><p-table [value]="assets" [loading]="loading" [lazy]="true" [totalRecords]="assetTotal" [paginator]="true" [rows]="25" (onLazyLoad)="loadAssets($event)" responsiveLayout="scroll"><ng-template pTemplate="header"><tr><th>Asset</th><th>Current profit</th><th>Margin</th><th>Completeness</th></tr></ng-template><ng-template pTemplate="body" let-x><tr><td><a [routerLink]="['/business/assets/profile',x.assetId,'profitability']">{{x.assetNo || ('#'+x.assetId)}}</a></td><td [class.text-red-500]="x.currentExpectedProfit < 0">{{x.currentExpectedProfit == null ? 'Not Available' : (x.currentExpectedProfit | currency:x.currencyCode:'symbol':'1.2-2')}}</td><td>{{x.currentProfitMarginPercentage == null ? 'Not Available' : x.currentProfitMarginPercentage + '%'}}</td><td><p-tag [value]="x.dataCompletenessCode" [severity]="x.dataCompletenessCode==='COMPLETE'?'success':'warn'"></p-tag></td></tr></ng-template><ng-template pTemplate="emptymessage"><tr><td colspan="4" class="text-center p-4">No allocated assets are available for this contract.</td></tr></ng-template></p-table></section>` })
export class ContractProfitabilityComponent implements OnInit {
    contractId=0; canManage=false; assets:ProfitabilitySnapshot[]=[]; loading=false; assetTotal=0;
    constructor(private readonly route:ActivatedRoute, private readonly permissions:PermissionService, private readonly profitability:ProfitabilityService) {}
    ngOnInit():void { this.contractId=Number(this.route.snapshot.params['id'] ?? this.route.parent?.snapshot.params['id']); this.canManage=this.permissions.hasPermission('businessintelligence.profitabilityrecalculation.manage'); this.loadAssets(); }
    loadAssets(event?: { first?: number; rows?: number }):void { if(!this.contractId)return; this.loading=true; this.profitability.searchContractAssets(this.contractId,{skip:event?.first ?? 0,take:event?.rows ?? 25,sortBy:'AssetNo'}).subscribe({next:x=>{this.assets=x.data?.records??[];this.assetTotal=x.data?.totalRecords??0;},error:()=>{this.assets=[];this.assetTotal=0;},complete:()=>this.loading=false}); }
}
