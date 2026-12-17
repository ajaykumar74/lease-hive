import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/components/app.layout';
import { Landing } from '@/views/landing/landing-component';
import { AuthGuard } from '@/shared/auth-guard.service';
import { PermissionGuard } from '@/shared/security/permission.guard';
import { TenantAccessBlocked } from './app/auth/tenant-access-blocked';
import { PublicDocumentVerificationComponent } from './app/views/public-document-verification/public-document-verification.component';

export const appRoutes: Routes = [
    { path: 'verify/document/:token', component: PublicDocumentVerificationComponent, title: 'Document verification' },
    {
        path: '',
        redirectTo: 'onboarding',
        pathMatch: 'full',
        /*   children: [
             {
                 path: '', 
                 redirectTo: 'onboarding',
                 pathMatch: 'full',
                 data: { breadcrumb: 'Onboarding' },
             } , 
             {
                 path: 'dashboard',
                 loadChildren: () => import('./app/views/dashboard/dashboard.module').then(c => c.DashboardModule),
                 data: { breadcrumb: 'Dashboard' },
             },
         ],   */
    },

    
    {
        path: 'dashboard',
        loadChildren: () => import('./app/views/dashboard/dashboard.module').then(c => c.DashboardModule),
        data: { breadcrumb: 'Dashboard' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'dashboard/admin',
        loadChildren: () => import('./app/views/dashboard/dashboard.module').then(c => c.DashboardModule),
        data: { breadcrumb: 'Dashboard' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    // Settings is a contextual navigation entry. Feature pages retain their
    // established URLs so existing guards, bookmarks and CRUD routes remain intact.
    {
        path: 'settings',
        loadChildren: () => import('./app/layout/components/settings-workspace.routes').then(m => m.SETTINGS_WORKSPACE_CHILD_ROUTES),
        canActivate: [AuthGuard]
    },
    {
        path: 'audit-and-reporting',
        loadChildren: () => import('./app/layout/components/audit-reporting-workspace.routes').then(m => m.AUDIT_REPORTING_WORKSPACE_CHILD_ROUTES),
        canActivate: [AuthGuard]
    },
    {
        path: 'business',
        loadChildren: () => import('./app/views/business/business.routes').then(m => m.BUSINESS_ROUTES),
        data: { breadcrumb: 'Business' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'reports',
        loadChildren: () => import('./app/views/reports/reports.routes').then(m => m.REPORTS_ROUTES),
        data: { breadcrumb: 'Reports' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'contracts',
        loadChildren: () => import('./app/views/business/leaseContracts.routes').then(m => m.LEASE_CONTRACT_ROUTES),
        data: { breadcrumb: 'Lease Contracts' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'billing-finance',
        loadChildren: () => import('./app/views/business/billingFinance.routes').then(m => m.BILLING_FINANCE_ROUTES),
        data: { breadcrumb: 'Billing & Finance' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'maintenance-insurance',
        loadChildren: () => import('./app/views/business/maintenanceInsurance.routes').then(m => m.MAINTENANCE_INSURANCE_ROUTES),
        data: { breadcrumb: 'Maintenance & Insurance' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'eol-disposal',
        loadChildren: () => import('./app/views/business/eolDisposal.routes').then(m => m.EOL_DISPOSAL_ROUTES),
        data: { breadcrumb: 'End-of-Lease & Disposal' },
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard, PermissionGuard]
    },
    {
        path: 'customer-portal',
        loadChildren: () => import('./app/views/customerPortal/customer-portal.routes').then(m => m.CUSTOMER_PORTAL_ROUTES),
        data: { breadcrumb: 'Customer Portal' },
        canActivate: [AuthGuard]
    },
    // Short customer-facing URLs retained alongside the established portal URLs.
    {
        path: 'customer',
        loadChildren: () => import('./app/views/customerPortal/customer-portal.routes').then(m => m.CUSTOMER_PORTAL_ROUTES),
        data: { breadcrumb: 'Customer Portal' },
        canActivate: [AuthGuard]
    },
    {
        path: 'supplier',
        loadChildren: () => import('./app/views/supplierPortal/supplier-portal.routes').then(m => m.SUPPLIER_PORTAL_ROUTES),
        data: { breadcrumb: 'Supplier Portal' },
        canActivate: [AuthGuard]
    },
    {
        path: 'service-provider',
        loadChildren: () => import('./app/views/serviceProviderPortal/service-provider-portal.routes').then(m => m.SERVICE_PROVIDER_PORTAL_ROUTES),
        data: { breadcrumb: 'Service Provider Portal' },
        canActivate: [AuthGuard]
    },
    
    /*   { path: 'notfound', component: Notfound }, */

    {
        path: 'auth',
        loadChildren: () => import('./app/auth/authentication.module').then(m => m.AuthenticationModule),
    },
    { path: 'tenant-access-blocked', component: TenantAccessBlocked },

    { path: '**', redirectTo: '/notfound' },

];
