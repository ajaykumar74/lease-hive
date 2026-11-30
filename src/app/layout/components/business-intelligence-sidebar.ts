import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PermissionService } from '@/shared/security/permission.service';

interface BusinessIntelligenceMenuItem {
    label: string;
    route: string;
    icon: string;
    available?: boolean;
}

interface BusinessIntelligenceMenuGroup {
    label: string;
    icon: string;
    items: BusinessIntelligenceMenuItem[];
}

@Component({
    selector: 'app-business-intelligence-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
        <aside class="layout-sidebar bi-sidebar">
            <div class="bi-sidebar__brand">
                <a routerLink="/dashboard/mydashboard" class="app-logo">
                    <img src="demo/images/fleetpro-icon.png" alt="LeaseHive" />
                </a>
            </div>
            <div class="layout-menu-container bi-sidebar__menu">
                <a class="bi-sidebar__back" routerLink="/dashboard/mydashboard">
                    <i class="pi pi-arrow-left"></i><span>Back to Main Menu</span>
                </a>
                <div class="bi-sidebar__label">Business Intelligence</div>
                <nav>
                    <a *ngIf="canDashboard" routerLink="/business/business-intelligence/dashboard" routerLinkActive="active" class="bi-sidebar__item">
                        <i class="pi pi-chart-pie"></i><span>Executive Dashboard</span>
                    </a>

                    <section *ngFor="let group of plannedFeatureGroups" class="bi-sidebar__group" [class.hidden]="!canViewPlannedFeatures">
                        <div class="bi-sidebar__group-title"><i [class]="group.icon"></i><span>{{ group.label }}</span></div>
                        <a *ngFor="let item of group.items"
                            [routerLink]="item.route"
                            routerLinkActive="active"
                            class="bi-sidebar__item bi-sidebar__item--nested"
                            [class.hidden]="item.available && !canCashFlow">
                            <i [class]="item.icon"></i><span>{{ item.label }}</span>
                        </a>
                    </section>

                    <section class="bi-sidebar__group" *ngIf="canViewExistingAnalytics">
                        <div class="bi-sidebar__group-title"><i class="pi pi-chart-bar"></i><span>Profitability Analysis</span></div>
                        <a *ngIf="canAssets" routerLink="/business/business-intelligence/assets" routerLinkActive="active" class="bi-sidebar__item bi-sidebar__item--nested"><i class="pi pi-chart-line"></i><span>Asset Profitability</span></a>
                        <a *ngIf="canContracts" routerLink="/business/business-intelligence/contracts" routerLinkActive="active" class="bi-sidebar__item bi-sidebar__item--nested"><i class="pi pi-file-chart-line"></i><span>Contract Profitability</span></a>
                        <a *ngIf="canCustomers" routerLink="/business/business-intelligence/customers" routerLinkActive="active" class="bi-sidebar__item bi-sidebar__item--nested"><i class="pi pi-users"></i><span>Customer Profitability</span></a>
                        <a *ngIf="canCategories" routerLink="/business/business-intelligence/categories" routerLinkActive="active" class="bi-sidebar__item bi-sidebar__item--nested"><i class="pi pi-tags"></i><span>Category Performance</span></a>
                        <a *ngIf="canReconciliation" routerLink="/business/business-intelligence/reconciliation" routerLinkActive="active" class="bi-sidebar__item bi-sidebar__item--nested"><i class="pi pi-check-square"></i><span>Financial Reconciliation</span></a>
                    </section>
                </nav>
            </div>
        </aside>
    `,
    styles: [`
        .bi-sidebar{display:flex;flex-direction:column}.bi-sidebar__brand{padding:.85rem 1rem .65rem;border-bottom:1px solid var(--surface-border)}.bi-sidebar__brand img{width:7.25rem;height:2.25rem;object-fit:contain}.bi-sidebar__menu{padding:.75rem;overflow-y:auto}.bi-sidebar__back,.bi-sidebar__item{display:flex;align-items:center;gap:.7rem;border-radius:.5rem;color:var(--text-color);text-decoration:none;font-size:.86rem}.bi-sidebar__back{padding:.72rem;margin-bottom:1rem;background:var(--surface-100);font-weight:600}.bi-sidebar__item{padding:.64rem .72rem;margin:.1rem 0}.bi-sidebar__item--nested{padding-left:1.15rem}.bi-sidebar__item:hover,.bi-sidebar__item.active{background:color-mix(in srgb,var(--primary-color) 12%,transparent);color:var(--primary-color)}.bi-sidebar__item i{width:1rem;text-align:center}.bi-sidebar__label,.bi-sidebar__group-title{color:var(--text-color-secondary);font-size:.69rem;font-weight:700;letter-spacing:.08em;padding:0 .72rem .45rem;text-transform:uppercase}.bi-sidebar__group{margin-top:1rem}.bi-sidebar__group-title{display:flex;align-items:center;gap:.55rem}.bi-sidebar__group-title i{font-size:.8rem}.hidden{display:none}
    `]
})
export class BusinessIntelligenceSidebar {
    readonly plannedFeatureGroups: BusinessIntelligenceMenuGroup[] = [
        {
            label: 'Treasury & Cash Flow', icon: 'pi pi-wallet', items: [
                { label: 'Cash Flow Forecast', route: '/business/business-intelligence/cash-flow', icon: 'pi pi-chart-line', available: true },
                { label: 'Funding Exposure', route: '/business/business-intelligence/funding-exposure', icon: 'pi pi-money-bill' },
                { label: 'Capital Deployment', route: '/business/business-intelligence/capital-deployment', icon: 'pi pi-briefcase' },
                { label: 'Liquidity Management', route: '/business/business-intelligence/liquidity-management', icon: 'pi pi-building-columns' }
            ]
        },
        {
            label: 'Portfolio & Risk', icon: 'pi pi-shield', items: [
                { label: 'Portfolio Overview', route: '/business/business-intelligence/portfolio-overview', icon: 'pi pi-chart-pie' },
                { label: 'Credit Exposure', route: '/business/business-intelligence/credit-exposure', icon: 'pi pi-credit-card' },
                { label: 'Concentration Risk', route: '/business/business-intelligence/concentration-risk', icon: 'pi pi-sitemap' },
                { label: 'Residual Value Exposure', route: '/business/business-intelligence/residual-value-exposure', icon: 'pi pi-exclamation-triangle' }
            ]
        },
        {
            label: 'Revenue & Collections', icon: 'pi pi-money-bill', items: [
                { label: 'Revenue Analysis', route: '/business/business-intelligence/revenue-analysis', icon: 'pi pi-chart-bar' },
                { label: 'Receivables Ageing', route: '/business/business-intelligence/receivables-ageing', icon: 'pi pi-calendar-clock' },
                { label: 'Collection Performance', route: '/business/business-intelligence/collection-performance', icon: 'pi pi-check-circle' },
                { label: 'Revenue Leakage', route: '/business/business-intelligence/revenue-leakage', icon: 'pi pi-search' }
            ]
        },
        {
            label: 'Asset Performance', icon: 'pi pi-box', items: [
                { label: 'Asset Utilisation', route: '/business/business-intelligence/asset-utilisation', icon: 'pi pi-chart-line' },
                { label: 'Idle Assets', route: '/business/business-intelligence/idle-assets', icon: 'pi pi-pause-circle' },
                { label: 'Lifecycle Costs', route: '/business/business-intelligence/lifecycle-costs', icon: 'pi pi-history' },
                { label: 'End-of-Lease Forecast', route: '/business/business-intelligence/end-of-lease-forecast', icon: 'pi pi-calendar' }
            ]
        },
        {
            label: 'Business Planning', icon: 'pi pi-bullseye', items: [
                { label: 'Investment Simulator', route: '/business/business-intelligence/investment-simulator', icon: 'pi pi-calculator' },
                { label: 'Business Targets', route: '/business/business-intelligence/business-targets', icon: 'pi pi-flag' },
                { label: 'Budget vs Actual', route: '/business/business-intelligence/budget-vs-actual', icon: 'pi pi-arrow-right-arrow-left' },
                { label: 'Scenario Analysis', route: '/business/business-intelligence/scenario-analysis', icon: 'pi pi-sliders-h' }
            ]
        }
    ];

    constructor(private readonly permissions: PermissionService) {}

    get canDashboard(): boolean { return this.permissions.hasPermission('businessintelligence.dashboard.view'); }
    get canCashFlow(): boolean { return this.permissions.hasPermission('businessintelligence.cashflow.view'); }
    get canAssets(): boolean { return this.permissions.hasPermission('businessintelligence.assetprofitability.view'); }
    get canContracts(): boolean { return this.permissions.hasPermission('businessintelligence.contractprofitability.view'); }
    get canCustomers(): boolean { return this.permissions.hasPermission('businessintelligence.customerprofitability.view'); }
    get canCategories(): boolean { return this.permissions.hasPermission('businessintelligence.categoryprofitability.view'); }
    get canReconciliation(): boolean { return this.permissions.hasPermission('businessintelligence.reconciliation.view'); }
    get canViewExistingAnalytics(): boolean { return this.canAssets || this.canContracts || this.canCustomers || this.canCategories || this.canReconciliation; }
    get canViewPlannedFeatures(): boolean { return this.canDashboard || this.canCashFlow || this.canViewExistingAnalytics; }
}
