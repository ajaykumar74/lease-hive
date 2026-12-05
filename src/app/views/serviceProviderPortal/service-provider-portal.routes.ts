import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/components/app.layout';
import { AuthGuard } from '@/shared/auth-guard.service';
import { CustomerPortalInvitationComponent } from '@/views/customerPortal/customer-portal-invitation.component';
import { ServiceProviderPortalAdministratorGuard, ServiceProviderPortalGuard } from './service-provider-portal.guard';
import { ServiceProviderPortalDashboardComponent } from './service-provider-portal-dashboard.component';
import { ServiceProviderWorkOrdersComponent } from './service-provider-work-orders.component';
import { ServiceProviderWorkOrderDetailComponent } from './service-provider-work-order-detail.component';
import { ServiceProviderInvoicesComponent } from './service-provider-invoices.component';

export const SERVICE_PROVIDER_PORTAL_ROUTES: Routes = [{ path: '', component: AppLayout, canActivate: [AuthGuard], children: [
    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    { path: 'dashboard', component: ServiceProviderPortalDashboardComponent, canActivate: [ServiceProviderPortalGuard], data: { title: 'Service Provider Dashboard' } },
    { path: 'work-orders', component: ServiceProviderWorkOrdersComponent, canActivate: [ServiceProviderPortalGuard], data: { title: 'Assigned Work Orders' } },
    { path: 'work-orders/:id', component: ServiceProviderWorkOrderDetailComponent, canActivate: [ServiceProviderPortalGuard], data: { title: 'Work Order' } },
    { path: 'invoices', component: ServiceProviderInvoicesComponent, canActivate: [ServiceProviderPortalGuard], data: { title: 'Maintenance Invoices' } },
    { path: 'users', component: CustomerPortalInvitationComponent, canActivate: [ServiceProviderPortalAdministratorGuard], data: { title: 'Manage Service Provider Users', portalType: 'ServiceProvider' } }
] }];
