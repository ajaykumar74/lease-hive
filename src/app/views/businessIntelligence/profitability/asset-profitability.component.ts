import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PermissionService } from '@/shared/security/permission.service';
import { ProfitabilityDetailComponent } from './profitability-detail.component';

@Component({
  standalone: true,
  imports: [ProfitabilityDetailComponent],
  template: `<app-profitability-detail entityType="asset" [entityId]="assetId" [canManage]="canManage"></app-profitability-detail>`
})
export class AssetProfitabilityComponent implements OnInit {
  assetId=0; canManage=false;
  constructor(private readonly route: ActivatedRoute, private readonly permissions: PermissionService) {}
  ngOnInit(): void { this.assetId=Number(this.route.parent?.snapshot.params['id']); this.canManage=this.permissions.hasPermission('businessintelligence.profitabilityrecalculation.manage'); }
}
