import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/components/app.layout';
import { AuthGuard } from '@/shared/auth-guard.service';
import { BusinessFeatureComponent } from './business-feature.component';
import { CrmDashboardComponent } from './crm-dashboard.component';
import { ASSET_ROUTES } from './assets.routes';
import { PARTY_ROUTES } from './parties.routes';
import { ORGANISATION_ROUTES } from './organisations.routes';
import { PROCUREMENT_ROUTES } from './procurement.route';
import { AssetProfitabilityListComponent } from '@/views/businessIntelligence/profitability/asset-profitability-list.component';
import { AssetProfitabilityComponent } from '@/views/businessIntelligence/profitability/asset-profitability.component';
import { ContractProfitabilityComponent } from '@/views/businessIntelligence/profitability/contract-profitability.component';
import { ContractProfitabilityListComponent } from '@/views/businessIntelligence/profitability/contract-profitability-list.component';
import { ExecutiveDashboardComponent } from '@/views/businessIntelligence/executive-dashboard.component';
import { CustomerProfitabilityComponent } from '@/views/businessIntelligence/customer-profitability.component';
import { CustomerProfitabilityDetailComponent } from '@/views/businessIntelligence/customer-profitability-detail.component';
import { CategoryProfitabilityComponent } from '@/views/businessIntelligence/category-profitability.component';
import { CategoryProfitabilityDetailComponent } from '@/views/businessIntelligence/category-profitability-detail.component';
import { FinancialReconciliationComponent } from '@/views/businessIntelligence/financial-reconciliation.component';
import { CashFlowDashboardComponent } from '@/views/businessIntelligence/cash-flow-dashboard.component';
import { FeatureNotAvailableComponent } from '@/views/businessIntelligence/feature-not-available.component';
import { PermissionGuard } from '@/shared/security/permission.guard';

interface BusinessPage {
    path: string;
    title: string;
    area: 'CRM' | 'Origination';
    icon?: string;
}

const pages: BusinessPage[] = [
    { path: 'crm/dashboard', title: 'CRM Dashboard', area: 'CRM', icon: 'pi pi-chart-bar' },
    { path: 'crm/leads', title: 'All Leads', area: 'CRM', icon: 'pi pi-list' },
    { path: 'crm/leads/create', title: 'New Lead', area: 'CRM', icon: 'pi pi-plus' },
    { path: 'crm/leads/my', title: 'My Leads', area: 'CRM', icon: 'pi pi-user' },
    { path: 'crm/activities', title: 'Lead Activities', area: 'CRM', icon: 'pi pi-calendar' },
    { path: 'crm/leaseRequirementAssets', title: 'Lease Requirement Asset', area: 'CRM', icon: 'pi pi-calendar' },
    { path: 'crm/approval-actions', title: 'Approval Actions', area: 'CRM', icon: 'pi pi-check-circle' },
    { path: 'crm/opportunities/pipeline', title: 'Opportunity Pipeline', area: 'CRM', icon: 'pi pi-chart-line' },
    { path: 'crm/opportunities', title: 'All Opportunities', area: 'CRM', icon: 'pi pi-list' },
    { path: 'crm/opportunities/create', title: 'New Opportunity', area: 'CRM', icon: 'pi pi-plus' },
    { path: 'crm/leaseRequirements', title: 'Lease Requirements', area: 'CRM', icon: 'pi pi-file-edit' },
    { path: 'crm/leaseRequirements/create', title: 'New Lease Requirement', area: 'CRM', icon: 'pi pi-plus' },
    { path: 'origination/quotes', title: 'All Quotes', area: 'Origination', icon: 'pi pi-file' },
    { path: 'origination/quotes/approvals', title: 'Quotes for Approval', area: 'Origination', icon: 'pi pi-check-square' },
    { path: 'origination/quotes/issued', title: 'Issued Quotes', area: 'Origination', icon: 'pi pi-send' },
    { path: 'origination/quotes/assets', title: 'Quote Assets', area: 'CRM', icon: 'pi pi-box' },
    { path: 'origination/quotes/snapshot', title: 'Quote Snapshots', area: 'Origination', icon: 'pi pi-send' },
    { path: 'origination/quotes/charges', title: 'Quote Charges', area: 'Origination', icon: 'pi pi-send' },
    { path: 'origination/quotes/discount', title: 'Quote Discounts', area: 'Origination', icon: 'pi pi-send' },
    { path: 'origination/quotes/taxes', title: 'Quote Taxes', area: 'Origination', icon: 'pi pi-percentage' },
    { path: 'origination/quotes/acceptances', title: 'Quote Acceptances', area: 'Origination', icon: 'pi pi-send' },
    { path: 'origination/credit/applications', title: 'Credit Applications', area: 'Origination', icon: 'pi pi-list' },
    { path: 'origination/credit/ApplicantPartys', title: 'Credit Applicant Partys', area: 'Origination', icon: 'pi pi-list' },
    { path: 'origination/credit/review', title: 'Credit Review', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/assessment', title: 'Credit Assessment', area: 'CRM', icon: 'pi pi-file-check' },
    { path: 'origination/credit/CreditBureauResult', title: 'Credit  BureauResult ', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/exposure', title: 'Credit Exposure', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/snapshot', title: 'Credit Snapshot', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/document', title: 'Credit Documents', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/decision', title: 'Credit Decision', area: 'Origination', icon: 'pi pi-search' },
    { path: 'origination/credit/approvals', title: 'Credit Approvals', area: 'Origination', icon: 'pi pi-check-circle' },
    { path: 'origination/credit/limits', title: 'Credit Limits', area: 'Origination', icon: 'pi pi-wallet' },
    { path: 'origination/credit/Conditions', title: 'Credit Conditions', area: 'Origination', icon: 'pi pi-wallet' },
    { path: 'origination/approvals', title: 'Approvals', area: 'Origination', icon: 'pi pi-verified' },
    { path: 'origination/handoffs', title: 'Contract Handoffs', area: 'Origination', icon: 'pi pi-arrow-right-arrow-left' },
    { path: 'crm/config/lead-statuses', title: 'Lead Statuses', area: 'CRM', icon: 'pi pi-cog' },
    { path: 'origination/config/quote-statuses', title: 'Quote Statuses', area: 'Origination', icon: 'pi pi-cog' },
    { path: 'crm/config/opportunity-stages', title: 'Opportunity Stages', area: 'CRM', icon: 'pi pi-cog' },
    { path: 'origination/config/credit-statuses', title: 'Credit Statuses', area: 'Origination', icon: 'pi pi-cog' }
];

const BUSINESS_INTELLIGENCE_PLACEHOLDER_PAGES = [
    { path: 'funding-exposure', title: 'Funding Exposure' },
    { path: 'capital-deployment', title: 'Capital Deployment' },
    { path: 'liquidity-management', title: 'Liquidity Management' },
    { path: 'portfolio-overview', title: 'Portfolio Overview' },
    { path: 'credit-exposure', title: 'Credit Exposure' },
    { path: 'concentration-risk', title: 'Concentration Risk' },
    { path: 'residual-value-exposure', title: 'Residual Value Exposure' },
    { path: 'revenue-analysis', title: 'Revenue Analysis' },
    { path: 'receivables-ageing', title: 'Receivables Ageing' },
    { path: 'collection-performance', title: 'Collection Performance' },
    { path: 'revenue-leakage', title: 'Revenue Leakage' },
    { path: 'asset-utilisation', title: 'Asset Utilisation' },
    { path: 'idle-assets', title: 'Idle Assets' },
    { path: 'lifecycle-costs', title: 'Lifecycle Costs' },
    { path: 'end-of-lease-forecast', title: 'End-of-Lease Forecast' },
    { path: 'investment-simulator', title: 'Investment Simulator' },
    { path: 'business-targets', title: 'Business Targets' },
    { path: 'budget-vs-actual', title: 'Budget vs Actual' },
    { path: 'scenario-analysis', title: 'Scenario Analysis' }
];
///business/crm/config/lead-sources

export const BUSINESS_ROUTES: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [AuthGuard],
        children: [
            {
                path: '',
                redirectTo: 'crm/dashboard',
                pathMatch: 'full'
            },
            {
                path: 'crm/dashboard',
                component: CrmDashboardComponent,
                data: { title: 'CRM Dashboard', breadcrumb: 'CRM Dashboard' }
            },
            {
                path: 'business-intelligence/dashboard',
                component: ExecutiveDashboardComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Executive Dashboard', breadcrumb: 'Executive Dashboard' }
            },
            {
                path: 'business-intelligence/assets',
                component: AssetProfitabilityListComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Asset Profitability', breadcrumb: 'Asset Profitability' }
            },
            {
                path: 'business-intelligence/assets/:id',
                component: AssetProfitabilityComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Asset Profitability', breadcrumb: 'Asset Profitability' }
            },
            {
                path: 'business-intelligence/contracts',
                component: ContractProfitabilityListComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Contract Profitability', breadcrumb: 'Contract Profitability' }
            },
            {
                path: 'business-intelligence/contracts/:id',
                component: ContractProfitabilityComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Contract Profitability', breadcrumb: 'Contract Profitability' }
            },
            {
                path: 'business-intelligence/customers',
                component: CustomerProfitabilityComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Customer Profitability', breadcrumb: 'Customer Profitability' }
            },
            {
                path: 'business-intelligence/customers/:id',
                component: CustomerProfitabilityDetailComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Customer Profitability', breadcrumb: 'Customer Profitability' }
            },
            {
                path: 'business-intelligence/categories',
                component: CategoryProfitabilityComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Category Performance', breadcrumb: 'Category Performance' }
            },
            {
                path: 'business-intelligence/categories/:id',
                component: CategoryProfitabilityDetailComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Category Performance', breadcrumb: 'Category Performance' }
            },
            {
                path: 'business-intelligence/reconciliation',
                component: FinancialReconciliationComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Financial Reconciliation', breadcrumb: 'Financial Reconciliation' }
            },
            {
                path: 'business-intelligence/cash-flow',
                component: CashFlowDashboardComponent,
                canActivate: [PermissionGuard],
                data: { title: 'Cash Flow Forecast', breadcrumb: 'Cash Flow Forecast' }
            },
            ...BUSINESS_INTELLIGENCE_PLACEHOLDER_PAGES.map(page => ({
                path: `business-intelligence/${page.path}`,
                component: FeatureNotAvailableComponent,
                canActivate: [PermissionGuard],
                data: { title: page.title, breadcrumb: page.title, featureName: page.title }
            })),
            {
                path: 'crm/config/lead-sources',
                data: { title: 'Lead Sources', breadcrumb: 'Lead Sources' },
                loadChildren: () => import('@/views/crm/leadSource/leadSource.module').then((m) => m.LeadSourceModule)
            },
            {
                path: 'crm/config/lead-statuses',
                data: { title: 'Lead Statuses', breadcrumb: 'Lead Statuses' },
                loadChildren: () => import('@/views/crm/leadStatus/leadStatus.module').then((m) => m.LeadStatusModule)
            },
            {
                path: 'crm/config/opportunity-stages',
                data: { title: 'Opportunity Stages', breadcrumb: 'Opportunity Stages' },
                loadChildren: () => import('@/views/crm/opportunityStage/opportunityStage.module').then((m) => m.OpportunityStageModule)
            },
            {
                path: 'origination/config/quote-statuses',
                data: { title: 'Quote Statuses', breadcrumb: 'Quote Statuses' },
                loadChildren: () => import('@/views/crm/quoteStatus/quoteStatus.module').then((m) => m.QuoteStatusModule)
            },
            {
                path: 'origination/config/credit-statuses',
                data: { title: 'Credit Statuses', breadcrumb: 'Credit Statuses' },
                loadChildren: () => import('@/views/crm/creditApplicationStatus/creditApplicationStatus.module').then((m) => m.CreditApplicationStatusModule)
            },
            {
                path: 'crm/leads',
                data: { title: 'Leads', breadcrumb: 'Leads' },
                loadChildren: () => import('@/views/crm/lead/lead.module').then((m) => m.LeadModule)
            },
            {
                path: 'crm/activities',
                data: { title: 'Activities', breadcrumb: 'Activities' },
                loadChildren: () => import('@/views/crm/leadActivity/leadActivity.module').then((m) => m.LeadActivityModule)
            },
            {
                path: 'crm/opportunities/new',
                redirectTo: 'crm/opportunities/create',
                pathMatch: 'full'
            },
            {
                path: 'crm/opportunities',
                data: { title: 'Opportunities', breadcrumb: 'Opportunities' },
                loadChildren: () => import('@/views/crm/opportunity/opportunity.module').then((m) => m.OpportunityModule)
            },
            {
                path: 'origination/requirements/new',
                redirectTo: 'crm/leaseRequirements/create',
                pathMatch: 'full'
            },
            {
                path: 'origination/requirements',
                data: { title: 'Lease Requirement', breadcrumb: 'Lease Requirement' },
                loadChildren: () => import('@/views/crm/leaseRequirement/leaseRequirement.module').then((m) => m.LeaseRequirementModule)
            },
            {
                path: 'crm/leaseRequirements',
                data: { title: 'Lease Requirements', breadcrumb: 'Lease Requirements' },
                loadChildren: () => import('@/views/crm/leaseRequirement/leaseRequirement.module').then((m) => m.LeaseRequirementModule)
            },
            {
                path: 'crm/leaseRequirementAssets',
                data: { title: 'Lease Requirement Assets', breadcrumb: 'Lease Requirement Assets' },
                loadChildren: () => import('@/views/crm/leaseRequirementAsset/leaseRequirementAsset.module').then((m) => m.LeaseRequirementAssetModule)
            },
            {
                path: 'crm/approval-actions',
                data: { title: 'Approval Actions', breadcrumb: 'Approval Actions' },
                loadChildren: () => import('@/views/crm/approvalAction/approvalAction.module').then((m) => m.ApprovalActionModule)
            },
            {
                path: 'origination/quotes/approvals',
                redirectTo: 'origination/credit/approvals',
                pathMatch: 'full'
            },
            {
                path: 'origination/quotes/issued',
                redirectTo: 'origination/quotes',
                pathMatch: 'full'
            },
            {
                path: 'origination/quotes/assets',
                data: { title: 'Quote Assets', breadcrumb: 'Quote Assets' },
                loadChildren: () => import('@/views/crm/quoteAsset/quoteAsset.module').then((m) => m.QuoteAssetModule)
            },
            {
                path: 'origination/quotes/snapshot',
                data: { title: 'Quote Snapshots', breadcrumb: 'Quote Snapshots' },
                loadChildren: () => import('@/views/crm/quotePartySnapshot/quotePartySnapshot.module').then((m) => m.QuotePartySnapshotModule)
            },
            {
                path: 'origination/quotes/charges',
                data: { title: 'Quote Charges', breadcrumb: 'Quote Charges' },
                loadChildren: () => import('@/views/crm/quoteCharge/quoteCharge.module').then((m) => m.QuoteChargeModule)
            },
            {
                path: 'origination/quotes/discount',
                data: { title: 'Quote Discounts', breadcrumb: 'Quote Discounts' },
                loadChildren: () => import('@/views/crm/quoteDiscount/quoteDiscount.module').then((m) => m.QuoteDiscountModule)
            },
            {
                path: 'origination/quotes/taxes',
                data: { title: 'Quote Taxes', breadcrumb: 'Quote Taxes' },
                loadChildren: () => import('@/views/crm/quoteTax/quoteTax.module').then((m) => m.QuoteTaxModule)
            },
            {
                path: 'origination/quotes/acceptances',
                data: { title: 'Quote Acceptances', breadcrumb: 'Quote Acceptances' },
                loadChildren: () => import('@/views/crm/quoteAcceptance/quoteAcceptance.module').then((m) => m.QuoteAcceptanceModule)
            },
            {
                path: 'origination/quotes/services',
                data: { title: 'Quote Services', breadcrumb: 'Quote Services' },
                loadChildren: () => import('@/views/crm/quoteService/quoteService.module').then((m) => m.QuoteServiceModule)
            },
            {
                path: 'origination/quotes/pricing-scenarios',
                data: { title: 'Quote Pricing Scenarios', breadcrumb: 'Quote Pricing Scenarios' },
                loadChildren: () => import('@/views/crm/quotePricingScenario/quotePricingScenario.module').then((m) => m.QuotePricingScenarioModule)
            },
            {
                path: 'origination/quotes/pricing-schedules',
                data: { title: 'Quote Pricing Schedules', breadcrumb: 'Quote Pricing Schedules' },
                loadChildren: () => import('@/views/crm/quotePricingSchedule/quotePricingSchedule.module').then((m) => m.QuotePricingScheduleModule)
            },
            {
                path: 'origination/config/lease-pricing-policies',
                data: { title: 'Lease Pricing Policies', breadcrumb: 'Lease Pricing Policies' },
                loadChildren: () => import('@/views/crm/leasePricingPolicy/leasePricingPolicy.module').then((m) => m.LeasePricingPolicyModule)
            },
            {
                path: 'origination/config/lease-services',
                data: { title: 'Lease Services', breadcrumb: 'Lease Services' },
                loadChildren: () => import('@/views/crm/leaseService/leaseService.module').then((m) => m.LeaseServiceModule)
            },
            {
                path: 'pricing/simulator',
                data: { title: 'Pricing Simulator', breadcrumb: 'Pricing Simulator' },
                loadChildren: () => import('@/views/business/pricingSimulator/pricing-simulator.module').then((m) => m.PricingSimulatorModule)
            },
            {
                path: 'origination/documents',
                redirectTo: 'crm/leaseRequirements',
                pathMatch: 'full'
            },
            {
                path: 'origination/quotes',
                data: { title: 'Quotes', breadcrumb: 'Quotes' },
                loadChildren: () => import('@/views/crm/quote/quote.module').then((m) => m.QuoteModule)
            },
            {
                path: 'origination/credit/applications',
                data: { title: 'Credit Applications', breadcrumb: 'Credit Applications' },
                loadChildren: () => import('@/views/crm/creditApplication/creditApplication.module').then((m) => m.CreditApplicationModule)
            },
            {
                path: 'origination/credit/ApplicantPartys',
                data: { title: 'Credit Applicant Partys', breadcrumb: 'Credit Applicant Partys' },
                loadChildren: () => import('@/views/crm/creditApplicantParty/creditApplicantParty.module').then((m) => m.CreditApplicantPartyModule)
            },

            {
                path: 'origination/credit/review',
                data: { title: 'Credit Assessment', breadcrumb: 'Credit Assessment' },
                loadChildren: () => import('@/views/crm/creditAssessment/creditAssessment.module').then((m) => m.CreditAssessmentModule)
            },
            {
                path: 'origination/credit/assessment',
                data: { title: 'Credit Assessment', breadcrumb: 'Credit Assessment' },
                loadChildren: () => import('@/views/crm/creditAssessment/creditAssessment.module').then((m) => m.CreditAssessmentModule)
            },
            {
                path: 'origination/credit/snapshot',
                data: { title: 'Credit Snapshot', breadcrumb: 'Credit Snapshot' },
                loadChildren: () => import('@/views/crm/creditFinancialSnapshot/creditFinancialSnapshot.module').then((m) => m.CreditFinancialSnapshotModule)
            },
            {
                path: 'origination/credit/CreditBureauResult',
                data: { title: 'Credit BureauResult', breadcrumb: 'Credit BureauResult' },
                loadChildren: () => import('@/views/crm/creditBureauResult/creditBureauResult.module').then((m) => m.CreditBureauResultModule)
            },
            {
                path: 'origination/credit/exposure',
                data: { title: 'Credit Snapshot', breadcrumb: 'Credit Snapshot' },
                loadChildren: () => import('@/views/crm/creditExposure/creditExposure.module').then((m) => m.CreditExposureModule)
            },
            {
                path: 'origination/credit/document',
                data: { title: 'Credit Snapshot', breadcrumb: 'Credit Snapshot' },
                loadChildren: () => import('@/views/crm/creditDocumentChecklist/creditDocumentChecklist.module').then((m) => m.CreditDocumentChecklistModule)
            },
            {
                path: 'origination/credit/decision',
                data: { title: 'Credit Decision', breadcrumb: 'Credit Decision' },
                loadChildren: () => import('@/views/crm/creditDecision/creditDecision.module').then((m) => m.CreditDecisionModule)
            },
            {
                path: 'origination/credit/limits',
                data: { title: 'Credit Limits', breadcrumb: 'Credit Limits' },
                loadChildren: () => import('@/views/crm/creditLimit/creditLimit.module').then((m) => m.CreditLimitModule)
            },
            {
                path: 'origination/credit/Conditions',
                data: { title: 'Credit Conditions', breadcrumb: 'Credit Conditions' },
                loadChildren: () => import('@/views/crm/creditCondition/creditCondition.module').then((m) => m.CreditConditionModule)
            },
            {
                path: 'origination/credit/approvals',
                data: { title: 'Credit Approvals', breadcrumb: 'Credit Approvals' },
                loadChildren: () => import('@/views/crm/approvalRequest/approvalRequest.module').then((m) => m.ApprovalRequestModule)
            },
            {
                path: 'origination/handoffs',
                data: { title: 'Handoffs', breadcrumb: 'Handoffs' },
                loadChildren: () => import('@/views/crm/originationHandoff/originationHandoff.module').then((m) => m.OriginationHandoffModule)
            },
            ...ASSET_ROUTES,
            ...PARTY_ROUTES,
            ...ORGANISATION_ROUTES,
            ...PROCUREMENT_ROUTES,

            ...pages.map((page) => ({
                path: page.path,
                component: BusinessFeatureComponent,
                data: {
                    title: page.title,
                    area: page.area,
                    icon: page.icon,
                    breadcrumb: page.title
                }
            }))
        ]
    }
];
