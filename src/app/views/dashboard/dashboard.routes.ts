import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { DashboardComponent } from './dashboard-component';
import { UserComponent } from './user-component';
import { AppLayout } from '@/layout/components/app.layout';
import { AuthGuard } from '@/shared/auth-guard.service';
import { AdminDashboardComponent } from './dashboardAdmin-component';
import { PlatformAdminDashboardComponent } from './platform-admin-dashboard.component';
import { NotificationModule } from '@/views/notification/notification.module';
import { CrmHelpDocumentComponent } from './crm-help-document.component';
import { PermissionGuard } from '@/shared/security/permission.guard';


const routes: Routes = [
  {
    path: '',
    component: AppLayout,
    children: [
      {
        path: '',
        redirectTo: 'mydashboard',
        pathMatch: 'full'
      },
      {
        path: 'mydashboard',
        component: DashboardComponent,
        data: {
          title: 'Dashboard',
          breadcrumb: 'Dashboard'
        },
      },
      {
        path: 'admin',
        component: AdminDashboardComponent,
        data: {
          title: 'Admin Dashboard',
          breadcrumb: 'Dashboard'
        },
      },
      {
        path: 'platform-admin',
        canActivate: [AuthGuard],
        component: PlatformAdminDashboardComponent,
        data: {
          title: 'Platform Administration',
          breadcrumb: 'Platform Administration'
        }
      },
      {
        path: 'platform-settings',
        canActivate: [AuthGuard],
        data: { breadcrumb: 'Platform Settings' },
        loadComponent: () => import('@/views/platformSettings/platform-settings.component').then(c => c.PlatformSettingsComponent),
      },
      {
        path: 'CRMHelpDoc',
        canActivate: [AuthGuard],
        component: CrmHelpDocumentComponent,
        data: {
          title: 'Leasora Documentation',
          breadcrumb: 'Leasora Documentation'
        }
      },
      {
        path: 'users',
        canActivate: [AuthGuard],
        component: UserComponent,
        data: {
          title: 'Users',
          breadcrumb: 'Users'
        }
      },
      {
        path: 'my-access',
        canActivate: [AuthGuard],
        data: { breadcrumb: 'My Access' },
        loadChildren: () => import('@/views/security/myAccess/myAccess.module').then(c => c.MyAccessModule),
      },
      {
        path: 'customers',
        data: { breadcrumb: 'Customers' },
        loadChildren: () => import('@/views/customer/customer.module').then(c => c.CustomerModule),
      },
      {
        path: 'tenants',
        data: { breadcrumb: 'Tenants' },
        loadChildren: () => import('@/views/tenants/tenant/tenant.module').then(c => c.TenantModule),
      },
      {
        path: 'subscriptionPlans',
        data: { breadcrumb: 'Subscription Plans' },
        loadChildren: () => import('@/views/tenants/subscriptionPlan/subscriptionPlan.module').then(c => c.SubscriptionPlanModule),
      },
      {
        path: 'featureDefinitions',
        data: { breadcrumb: 'Feature Definitions' },
        loadChildren: () => import('@/views/tenants/feature/feature.module').then(c => c.FeatureModule),
      },
      {
        path: 'tenantFeatures',
        data: { breadcrumb: 'Tenant Features' },
        loadChildren: () => import('@/views/tenants/tenantFeature/tenantFeature.module').then(c => c.TenantFeatureModule),
      },
      {
        path: 'tenantSubscriptions',
        data: { breadcrumb: 'Tenant Subscriptions' },
        loadChildren: () => import('@/views/tenants/tenantSubscription/tenantSubscription.module').then(c => c.TenantSubscriptionModule),
      },
      {
        path: 'tenantSecurityPolicys',
        data: { breadcrumb: 'Tenant Security Policies' },
        loadChildren: () => import('@/views/tenants/tenantSecurityPolicy/tenantSecurityPolicy.module').then(c => c.TenantSecurityPolicyModule),
      },
      {
        path: 'tenantUsages',
        data: { breadcrumb: 'Tenant Usage' },
        loadChildren: () => import('@/views/tenants/tenantUsage/tenantUsage.module').then(c => c.TenantUsageModule),
      },
      {
        path: 'tenantStatuss',
        data: { breadcrumb: 'Tenant Statuses' },
        loadChildren: () => import('@/views/tenants/tenantStatus/tenantStatus.module').then(c => c.TenantStatusModule),
      },
      {
        path: 'tenantAssetCategories',
        data: { breadcrumb: 'Tenant Asset Categories' },
        loadChildren: () => import('@/views/tenants/tenantAssetCategory/tenant-asset-category.module').then(c => c.TenantAssetCategoryModule),
      },
      {
        path: 'tenantInvitations',
        data: { breadcrumb: 'Tenant Invitations' },
        loadChildren: () => import('@/views/tenants/tenantInvitation/tenantInvitation.module').then(c => c.TenantInvitationModule),
      },
      {
        path: 'assetUsers',
        data: { breadcrumb: 'Asset Users' },
        loadChildren: () => import('@/views/assets/assetUser/assetUser.module').then(c => c.AssetUserModule),
      },
      {
        path: 'applicationUsers',
        data: { breadcrumb: 'Application Users' },
        loadChildren: () => import('@/views/applicationUser/applicationUser.module').then(c => c.ApplicationUserModule),
      },
      {
        path: 'roles',
        data: { breadcrumb: 'Roles' },
        loadChildren: () => import('@/views/role/role.module').then(c => c.RoleModule),
      },
      {
        path: 'permissions',
        data: { breadcrumb: 'Permissions' },
        loadChildren: () => import('@/views/permission/permission.module').then(c => c.PermissionModule),
      },
      {
        path: 'rolePermissions',
        data: { breadcrumb: 'Role Permissions' },
        loadChildren: () => import('@/views/rolePermission/rolePermission.module').then(c => c.RolePermissionModule),
      },
      {
        path: 'userRoles',
        data: { breadcrumb: 'User Roles' },
        loadChildren: () => import('@/views/userRole/userRole.module').then(c => c.UserRoleModule),
      },
      {
        path: 'userOrganisationUnits',
        data: { breadcrumb: 'User Organisation Units' },
        loadChildren: () => import('@/views/userOrganisationUnit/userOrganisationUnit.module').then(c => c.UserOrganisationUnitModule),
      },
      {
        path: 'userPartyAccesss',
        data: { breadcrumb: 'User Party Accesss' },
        loadChildren: () => import('@/views/userPartyAccess/userPartyAccess.module').then(c => c.UserPartyAccessModule),
      },
      {
        path: 'approvalAuthoritys',
        data: { breadcrumb: 'Approval Authorities' },
        loadChildren: () => import('@/views/approvalAuthority/approvalAuthority.module').then(c => c.ApprovalAuthorityModule),
      },
      {
        path: 'userDelegations',
        data: { breadcrumb: 'User Delegations' },
        loadChildren: () => import('@/views/userDelegation/userDelegation.module').then(c => c.UserDelegationModule),
      },
      {
        path: 'numberSequences',
        data: { breadcrumb: 'Number Sequences' },
        loadChildren: () => import('@/views/numberSequence/numberSequence.module').then(c => c.NumberSequenceModule),
      },
      {
        path: 'picklistItems',
        data: { breadcrumb: 'PickList Items' },
        loadChildren: () => import('@/views/picklistItem/picklistItem.module').then(c => c.PicklistItemModule),
      },
      {
        path: 'auditLogs',
        data: { breadcrumb: 'Audit Logs' },
        loadChildren: () => import('@/views/auditLog/auditLog.module').then(c => c.AuditLogModule),
      },
      {
        path: 'documentAuditEvents',
        data: { breadcrumb: 'Document Audit Events' },
        loadChildren: () => import('@/views/documents/documentAuditEvent/documentAuditEvent.module').then(c => c.DocumentAuditEventModule),
      },

      {
        path: 'planFeatures',
        data: { breadcrumb: 'plan Features' },
        loadChildren: () => import('@/views/tenants/planFeature/planFeature.module').then(c => c.PlanFeatureModule),
      },
      {
        path: 'prospects',
        data: { breadcrumb: 'Prospects' },
        loadChildren: () => import('@/views/prospect/prospect.module').then(c => c.ProspectModule),
      }, 
      {
        path: 'portalUsers',
        data: { breadcrumb: 'Portal Users' },
        loadChildren: () => import('@/views/portalUser/portalUser.module').then(c => c.PortalUserModule),
      },
      {
        path: 'brandPartners',
        data: { breadcrumb: 'Brand Partners' },
        loadChildren: () => import('@/views/brandPartner/brandPartner.module').then(c => c.BrandPartnerModule),
      },
      {
        path: 'contacts',
        data: { breadcrumb: 'Contacts' },
        loadChildren: () => import('@/views/contact/contact.module').then(c => c.ContactModule),
      },

      {
        path: 'settings',
        data: { breadcrumb: 'settings' },
        loadChildren: () => import('@/views/settings/settings.module').then(c => c.SettingsModule),
      },
      {
        path: 'plan-and-subscription',
        canActivate: [AuthGuard],
        data: { breadcrumb: 'Plan and Subscription' },
        loadComponent: () => import('@/views/tenantPlanSubscription/tenant-plan-subscription.component').then(c => c.TenantPlanSubscriptionComponent),
      },
      {
        path: 'documents',
        data: { breadcrumb: 'Documents' },
        loadChildren: () => import('@/views/documents/document/document.module').then(c => c.DocumentModule),
      },
      {
        path: 'document-types',
        data: { breadcrumb: 'Document Types' },
        loadChildren: () => import('@/views/documents/documentType/documentType.module').then(c => c.DocumentTypeModule),
      },
      {
        path: 'document-requirements',
        data: { breadcrumb: 'Document Requirements' },
        loadChildren: () => import('@/views/documents/documentRequirement/documentRequirement.module').then(c => c.DocumentRequirementModule),
      },
      {
        path: 'document-templates',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'Document Templates' },
        loadComponent: () => import('@/views/documents/documentTemplate/document-template.component').then(c => c.DocumentTemplateComponent),
      },
      {
        path: 'digital-signing-profiles',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'Digital Signing Profiles' },
        loadComponent: () => import('@/views/documents/digitalSigningProfile/digital-signing-profile.component').then(c => c.DigitalSigningProfileComponent),
      },

      {
        path: 'document-versions',
        data: { breadcrumb: 'Document Versions' },
        loadChildren: () => import('@/views/documents/documentVersion/documentVersion.module').then(c => c.DocumentVersionModule),
      },
      {
        path: 'document-access-logs',
        data: { breadcrumb: 'Document Access Logs' },
        loadChildren: () => import('@/views/documents/documentAccessLog/documentAccessLog.module').then(c => c.DocumentAccessLogModule),
      },
      {
        path: 'document-audit-events',
        data: { breadcrumb: 'Document Audit Events' },
        loadChildren: () => import('@/views/documents/documentAuditEvent/documentAuditEvent.module').then(c => c.DocumentAuditEventModule),
      },
      {
        path: 'document-legal-holds',
        data: { breadcrumb: 'Document Legal Holds' },
        loadChildren: () => import('@/views/documents/documentLegalHold/documentLegalHold.module').then(c => c.DocumentLegalHoldModule),
      },
      {
        path: 'document-retention-policies',
        data: { breadcrumb: 'Document Retention Policies' },
        loadChildren: () => import('@/views/documents/documentRetentionPolicy/documentRetentionPolicy.module').then(c => c.DocumentRetentionPolicyModule),
      },
      {
        path: 'upload-sessions',
        data: { breadcrumb: 'Upload Sessions' },
        loadChildren: () => import('@/views/documents/uploadSession/uploadSession.module').then(c => c.UploadSessionModule),
      },


      {
        path: 'exceptionLogs',
        data: { breadcrumb: 'Exception Logs' },
        loadChildren: () => import('@/views/exceptionLogs/exceptionLog.module').then(c => c.ExceptionLogModule),
      },
      {
        path: 'notifications',
        data: { breadcrumb: 'Notifications' },
        loadChildren: () => import('@/views/notification/notification.module').then(c => c.NotificationModule),
      },

   {
        path: 'tenantNotifications',
        data: { breadcrumb: 'Email templates' },
        loadChildren: () => import('@/views/tenants/tenantNotification/tenantNotification.module').then(c => c.TenantNotificationModule),
      },
 {
        path: 'emailProfiles',
        data: { breadcrumb: 'Email Profiles' },
        loadChildren: () => import('@/views/tenants/tenantEmailProfile/tenantEmailProfile.module').then(c => c.TenantEmailProfileModule),
      },
      {
        path: 'ai-settings',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'AI tenant settings' },
        loadComponent: () => import('@/views/ai/ai-tenant-settings.component').then(c => c.AiTenantSettingsComponent),
      },
      {
        path: 'tenant-settings',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'Tenant Settings' },
        loadComponent: () => import('@/views/tenantSettings/tenant-settings.component').then(c => c.TenantSettingsComponent),
      },
      {
        path: 'lease-pricing',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'Lease Pricing' },
        loadComponent: () => import('@/views/tenantSettings/pricingMethodConfiguration/pricing-method-configuration.component').then(c => c.PricingMethodConfigurationComponent),
      },
      {
        path: 'tax-configuration',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'Tax Configuration' },
        loadComponent: () => import('@/views/tenantSettings/taxConfiguration/tax-configuration.component').then(c => c.TaxConfigurationComponent),
      },
      {
        path: 'ai-assistant',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'AI assistant' },
        loadComponent: () => import('@/views/ai/ai-assistant.component').then(c => c.AiAssistantComponent),
      },
      {
        path: 'ai-usage',
        canActivate: [AuthGuard, PermissionGuard],
        data: { breadcrumb: 'AI usage' },
        loadComponent: () => import('@/views/ai/ai-usage-dashboard.component').then(c => c.AiUsageDashboardComponent),
      },

       {
        path: 'notificationRecipientRules',
        data: { breadcrumb: 'Notification recipient rules' },
        loadChildren: () => import('@/views/tenants/tenantNotificationRecipientRule/tenantNotificationRecipientRule.module').then(c => c.TenantNotificationRecipientRuleModule),
      },
       {
        path: 'emailJobQueues',
        data: { breadcrumb: 'Email Job Queue' },
        loadChildren: () => import('@/views/tenants/emailJobQueue/emailJobQueue.module').then(c => c.EmailJobQueueModule),
      },

      {
        path: 'document',
        data: { breadcrumb: 'document' },
        loadChildren: () => import('@/views/organisations/document/document.module').then(c => c.documentModule),
      },
      
       {
        path: 'leadSources',
        data: { breadcrumb: 'Lead Sources' },
        loadChildren: () => import('@/views/crm/leadSource/leadSource.module').then(c => c.LeadSourceModule),
      }  



    ]
  }
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class DashboardRoutingModule { } 
