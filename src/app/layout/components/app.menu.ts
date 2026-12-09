import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';
import { AppMenuitem } from './app.menuitem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { AppMenuItem, MenuPermissionService } from '@/shared/security/menu-permission.service';
import { PermissionService } from '@/shared/security/permission.service';
import { buildCustomerPortalMenu } from '@/views/customerPortal/customer-portal.menu';
import { buildSupplierPortalMenu } from '@/views/supplierPortal/supplier-portal.menu';
import { buildServiceProviderPortalMenu } from '@/views/serviceProviderPortal/service-provider-portal.menu';
import { SETTINGS_WORKSPACE_ROUTES } from './settings-workspace.config';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> `
})
export class AppMenu implements OnInit, OnDestroy {
    model: any[] = [];
    private sourceModel: AppMenuItem[] = [];
    private permissionSubscription?: Subscription;

    constructor(
        private readonly loggedInUserService: LoggedInUserService,
        private readonly menuPermissionService: MenuPermissionService,
        private readonly permissionService: PermissionService
    ) { }
    ngOnInit() {
        const isCustomerPortalUser = this.loggedInUserService.isCustomerPortalUser;
        if (isCustomerPortalUser) {
            this.model = buildCustomerPortalMenu(this.loggedInUserService.isCustomerPortalAdmin);
        } else if (this.loggedInUserService.isServiceProviderPortalUser) {
            this.model = buildServiceProviderPortalMenu(this.loggedInUserService.isServiceProviderPortalAdmin);
        } else if (this.loggedInUserService.isSupplierPortalUser) {
            this.model = buildSupplierPortalMenu(this.loggedInUserService.isSupplierPortalAdmin);
        } else if (this.loggedInUserService.isPlatformAdmin) {
            this.model = [
                {
                    label: 'Platform Administration',
                    icon: 'pi pi-shield',
                    items: [
                        { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard/platform-admin'], alwaysVisible: true },
                        { label: 'Background Jobs', icon: 'pi pi-fw pi-server', command: () => this.openHangfireDashboard(), tooltip: 'Monitor Hangfire processing', alwaysVisible: true },
                        { label: 'Platform Settings', icon: 'pi pi-fw pi-sliders-h', routerLink: ['/dashboard/platform-settings'], tooltip: 'Manage setting definitions and defaults available to tenants', alwaysVisible: true },
                        { label: 'Tenants', icon: 'pi pi-fw pi-building', routerLink: ['/dashboard/tenants'], alwaysVisible: true },
                        { label: 'Subscription Plans', icon: 'pi pi-fw pi-tags', routerLink: ['/dashboard/subscriptionPlans'], alwaysVisible: true },
                        { label: 'Tenant Subscriptions', icon: 'pi pi-fw pi-calendar', routerLink: ['/dashboard/tenantSubscriptions'], alwaysVisible: true },
                        { label: 'Tenant Security Policies', icon: 'pi pi-fw pi-shield', routerLink: ['/dashboard/tenantSecurityPolicys'], alwaysVisible: true },
                        { label: 'Tenant Usage', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/dashboard/tenantUsages'], alwaysVisible: true },
                        { label: 'Tenant Statuses', icon: 'pi pi-fw pi-flag', routerLink: ['/dashboard/tenantStatuss'], alwaysVisible: true },
                        { label: 'Tenant Invitations', icon: 'pi pi-fw pi-send', routerLink: ['/dashboard/tenantInvitations'], alwaysVisible: true }
                    ]
                }
            ];
        } else if (this.loggedInUserService.loggedInUser.AccountType == 'Platform') {
            this.model = [
                {
                    label: 'Dashboards',
                    icon: 'pi pi-server',
                    items: [
                        {
                            label: 'My Dashboard',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/mydashboard'],
                            tooltip: 'See your fleet/ actions and costs here'
                        },
                        {
                            label: 'My Fleet',
                            icon: 'pi pi-fw pi-car',
                            routerLink: ['/dashboard/myfleet'],
                            tooltip: 'View and add vehicles for subscription here'
                        },
                        {
                            label: 'Fleet Schedule',
                            icon: 'pi pi-fw pi-calendar-clock',
                            routerLink: ['/dashboard/vehicle-schedule'],
                            tooltip: 'View fleet schedule here'
                        },
                        {
                            label: 'Fleet Scores',
                            icon: 'pi pi-fw pi-chart-line',
                            routerLink: ['/dashboard/myfleet/scores'],
                            tooltip: 'See how each vehicle is scored here + Benchmark Functionality will be deployed during BETA'
                        },
                        {
                            label: 'Vehicle Insurance',
                            icon: 'pi pi-fw pi-check-square',
                            routerLink: ['/dashboard/insurances'],
                            tooltip: 'Capture your current insurance details here; allowing the system to track and manage renewal dates'
                        },
                        {
                            label: 'Service Calendar',
                            icon: 'pi pi-fw pi-calendar-times',
                            routerLink: ['/dashboard/serviceSchedules/calendar'],
                            tooltip: 'Check when your vehicles are due a next service/ MOT on the calendar based on vehicle registration date and last service history'
                        },
                        {
                            label: 'Service Booking',
                            icon: 'pi pi-fw pi-sort-down-fill',
                            tooltip: 'See all payments/ accounts processed via Leasora',
                            items: [
                                {
                                    label: 'Book a Service',
                                    icon: 'pi pi-fw pi-calendar-times',
                                    routerLink: ['/dashboard/serviceBookings/booknow'],
                                    tooltip: 'Book service for your vehicles'
                                },
                                {
                                    label: 'Active Bookings',
                                    icon: 'pi pi-fw pi-calendar-times',
                                    routerLink: ['/dashboard/serviceBookings'],
                                    tooltip: 'Confirm/ amend current service/ MOT/ Tyre bookings or make a new online booking here with over 6,600 service/ tyre centres'
                                },
                                {
                                    label: 'Bookings History',
                                    icon: 'pi pi-fw pi-calendar-times',
                                    routerLink: ['/dashboard/serviceBookings/history'],
                                    tooltip: 'Confirm/ amend current service/ MOT/ Tyre bookings or make a new online booking here with over 6,600 service/ tyre centres'
                                }
                            ]
                        },
                        {
                            label: 'Statements',
                            icon: 'pi pi-fw pi-sort-down-fill',
                            items: [
                                {
                                    label: 'Vehicle Statement',
                                    icon: 'pi pi-fw pi-file',
                                    routerLink: ['/dashboard/Statements'],
                                    tooltip: 'View and export all spend/ statements here'
                                }
                            ]
                        },
                        {
                            label: 'Accounts',
                            icon: 'pi pi-fw pi-sort-down-fill',
                            tooltip: 'See all payments/ accounts processed via Leasora',
                            items: [
                                {
                                    label: 'Leasora Invoices',
                                    icon: 'pi pi-fw pi-server',
                                    routerLink: ['/dashboard/invoices/list'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Payments',
                                    icon: 'pi pi-fw pi-wallet',
                                    routerLink: ['/dashboard/PaymentCheckout/list'],
                                    tooltip: ''
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Profile',
                    icon: 'pi pi-th-large',
                    tooltip: 'Set-up/ Set up admin users + allocate drivers to vehicles',
                    items: [
                        {
                            label: 'Settings',
                            icon: 'pi pi-fw pi-sort-down-fill',
                            items: [
                                {
                                    label: 'Users',
                                    icon: 'pi pi-fw pi-users',
                                    routerLink: ['/dashboard/portalUsers'],
                                    tooltip: ''
                                },

                                {
                                    label: 'Historic Invoices',
                                    icon: 'pi pi-fw pi-server',
                                    routerLink: ['/dashboard/serviceInvoices'],
                                    tooltip: 'Access all previous service invoices here'
                                },
                                {
                                    label: 'Items',
                                    icon: 'pi pi-fw pi-clipboard',
                                    routerLink: ['/dashboard/items'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Account Head',
                                    icon: 'pi pi-fw pi-user',
                                    routerLink: ['/dashboard/accountHeads'],
                                    tooltip: ''
                                }
                            ]
                        },
                        {
                            label: 'Susbscription',
                            icon: 'pi pi-fw pi-pen-to-square',
                            routerLink: ['/dashboard/subscriptions'],
                            tooltip: 'View and amend subscription/ cancel subscription here'
                        },
                        {
                            label: 'Referrals',
                            icon: 'pi pi-fw pi-id-card',
                            routerLink: ['/dashboard/referrals'],
                            tooltip: 'Happy with the solution? Create an easy and simple referral here to earn monthly credits on your subscription for every successful referral'
                        }
                    ]
                }
            ];
        } else if (this.loggedInUserService.loggedInUser.AccountType == 'Tenant') {
            this.model = [
                {
                    label: 'Dashboards',
                    icon: 'pi pi-server',
                    items: [
                        {
                            label: 'Dashboard',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/mydashboard/'],
                            tooltip: 'see your dashboard here'
                        },
                        {
                            label: 'AI Assistant',
                            icon: 'pi pi-fw pi-comments',
                            routerLink: ['/dashboard/ai-assistant'],
                            tooltip: 'Ask read-only questions with the AI assistant',
                            requiredPermission: 'ai.aiassistant.ask'
                        }
                    ]
                },
                {
                    label: 'Foundation',
                    icon: 'pi pi-server',
                    items: [
                        {
                            label: 'Organisation',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'Organisation Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/business/organisations/dashboard']
                                },
                                {
                                    label: 'Companies & legal entities',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/business/organisations'],
                                    tooltip: 'see you organisation/ legal entities here'
                                },
                                {
                                    label: 'Regions and branches',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/business/organisations/units'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                {
                                    label: 'Locations',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/business/organisations/locations'],
                                    tooltip: 'see your locations here'
                                },
                                {
                                    label: 'Departments',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/business/organisations/departments'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Cost Centres',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/business/organisations/cost-centres'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Profit Centres',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/business/organisations/profit-centres'],
                                    tooltip: ''
                                },

                                {
                                    label: 'Business calendars',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/business/organisations/calendars'],
                                    tooltip: ''
                                }/* ,
                                {
                                    label: 'Documents',
                                    icon: 'pi pi-fw pi-folder',
                                    routerLink: ['/business/organisations/documents']
                                } */
                            ]
                        },
                        {
                            label: 'Party Management',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'Party Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/business/parties/dashboard']
                                },
                                {
                                    label: 'All parties',
                                    icon: 'pi pi-fw pi-sign-in',
                                    routerLink: ['/business/parties']
                                },
                                {
                                    label: 'Customer profiles',
                                    icon: 'pi pi-fw pi-times-circle',
                                    routerLink: ['/business/parties/customer-profiles']
                                },
                                {
                                    label: 'Supplier profiles',
                                    icon: 'pi pi-fw pi-lock',
                                    routerLink: ['/business/parties/supplier-profiles']
                                },
                                {
                                    label: 'Supplier Service Area',
                                    icon: 'pi pi-fw pi-lock',
                                    routerLink: ['/business/parties/supplier-service-areas']
                                },
                                {
                                    label: 'Party roles',
                                    icon: 'pi pi-fw pi-user-plus',
                                    routerLink: ['/business/parties/roles']
                                },
                                {
                                    label: 'Party relationships',
                                    icon: 'pi pi-fw pi-question',
                                    routerLink: ['/business/parties/relationships']
                                },
                                {
                                    label: 'Party contacts',
                                    icon: 'pi pi-fw pi-question',
                                    routerLink: ['/business/parties/contacts']
                                },
                                {
                                    label: 'Party departments',
                                    icon: 'pi pi-fw pi-question',
                                    routerLink: ['/business/parties/partyDepartments']
                                },
                                {
                                    label: 'Tax & Banking',
                                    icon: 'pi pi-fw pi-wallet',
                                    items: [
                                        {
                                            label: 'GST registrations',
                                            icon: 'pi pi-fw pi-receipt',
                                            routerLink: ['/business/parties/gst-registrations'],
                                            tooltip: 'View party GST registrations'
                                        },
                                        {
                                            label: 'Party Locations',
                                            icon: 'pi pi-fw pi-map-marker',
                                            routerLink: ['/business/parties/locations'],
                                            tooltip: 'View party locations'
                                        },
                                        {
                                            label: 'Tax profiles',
                                            icon: 'pi pi-fw pi-percentage',
                                            routerLink: ['/business/parties/tax-profiles'],
                                            tooltip: 'View party tax registrations'
                                        },
                                        {
                                            label: 'Bank accounts',
                                            icon: 'pi pi-fw pi-building-columns',
                                            routerLink: ['/business/parties/bank-accounts'],
                                            tooltip: 'View party bank accounts'
                                        },
                                        {
                                            label: 'Credit profiles',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/business/parties/credit-profiles']
                                        },
                                        {
                                            label: 'Customer documents',
                                            icon: 'pi pi-fw pi-id-card',
                                            routerLink: ['/business/parties'],
                                            requiredPermission: 'document.document.view',
                                            tooltip: 'Open a saved party, then use its Documents section to upload against active document requirements.'
                                        },
                                        {
                                            label: 'Verification status',
                                            icon: 'pi pi-fw pi-verified',
                                            routerLink: ['/business/parties/verification-status']
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'People & Access',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'My Access',
                                    icon: 'pi pi-fw pi-shield',
                                    routerLink: ['/dashboard/my-access'],
                                    alwaysVisible: true,
                                    tooltip: 'View your roles, permissions, access scopes and delegations'
                                },
                                {
                                    label: 'Application users',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/applicationUsers/list'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                {
                                    label: 'Asset users',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/assetUsers/list'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                {
                                    label: 'Invite portal user',
                                    icon: 'pi pi-fw pi-user-plus',
                                    routerLink: ['/customer-portal/invite'],
                                    requiredPermission: 'customerportal.invitation.create',
                                    tooltip: 'Invite an authorised party contact to the customer portal'
                                },
                                {
                                    label: 'Roles and permissions',
                                    icon: 'pi pi-fw pi-home',
                                    items: [
                                        {
                                            label: 'Roles',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/roles/list']
                                        },
                                        {
                                            label: 'Permissions',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/permissions/list']
                                        },
                                        {
                                            label: 'Role Permissions',
                                            icon: 'pi pi-fw pi-key',
                                            routerLink: ['/dashboard/rolePermissions/list']
                                        },
                                        {
                                            label: 'User Roles',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/userRoles']
                                        },
                                        {
                                            label: 'User Organisation Units',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/userOrganisationUnits/list']
                                        },
                                        {
                                            label: 'User Party Access',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/userPartyAccesss/list']
                                        }
                                    ]
                                },

                                {
                                    label: 'Approval authority',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/dashboard/approvalAuthoritys/list'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Delegation',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/dashboard/userDelegations/list/'],
                                    tooltip: ''
                                }
                            ]
                        },
                        {
                            label: 'Audit & Reporting',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'Audit log',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/auditLogs/list/'],
                                    tooltip: 'See your app audit trail here'
                                },
                                {
                                    label: 'Login history',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/admin/'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                 {
                                            label: 'Email Job Queues',
                                            icon: 'pi pi-fw pi-inbox',
                                            routerLink: ['/dashboard/emailJobQueues/'],
                                            tooltip: 'Manage email job queues'
                                        },
                                 {
                                    label: 'Document Audit',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/documentAuditEvents/list/'],
                                    tooltip: 'See your document audit trail here'
                                },
                                {
                                    label: 'Master-data changes',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/admin/'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                {
                                    label: 'Approval history',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/dashboard/customers/list/'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Export centre',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/dashboard/customers/list/'],
                                    tooltip: ''
                                },
                                {
                                    label: 'Operational reports',
                                    icon: 'pi pi-fw pi-address-book',
                                    routerLink: ['/dashboard/customers/list/'],
                                    tooltip: ''
                                }
                            ]
                        },
                        {
                            label: 'Configurations and masters',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'Documents',
                                    icon: 'pi pi-fw pi-folder',
                                    items: [
                                        { label: 'Documents', icon: 'pi pi-fw pi-file', routerLink: ['/dashboard/documents'], tooltip: 'Manage tenant documents' },
                                        { label: 'Document Types', icon: 'pi pi-fw pi-tags', routerLink: ['/dashboard/document-types'], tooltip: 'Manage document classifications' },
                                        { label: 'Document Requirements', icon: 'pi pi-fw pi-tags', routerLink: ['/dashboard/document-requirements'], tooltip: 'Manage document requirements' },
                                        { label: 'Document Templates', icon: 'pi pi-fw pi-file-word', routerLink: ['/dashboard/document-templates'], requiredPermission: 'document.document.view', tooltip: 'Manage versioned DOCX templates' },
                                        { label: 'Digital Signing Profiles', icon: 'pi pi-fw pi-verified', routerLink: ['/dashboard/digital-signing-profiles'], requiredPermission: 'documents.signingprofile.view', tooltip: 'Manage document signing certificates' },
                                        { label: 'Retention Policies', icon: 'pi pi-fw pi-calendar-clock', routerLink: ['/dashboard/document-retention-policies'], tooltip: 'Manage document retention policies' },
                                        { label: 'Legal Holds', icon: 'pi pi-fw pi-lock', routerLink: ['/dashboard/document-legal-holds'], tooltip: 'Manage document legal holds' },
                                        { label: 'Versions', icon: 'pi pi-fw pi-history', routerLink: ['/dashboard/document-versions'], tooltip: 'Review document versions' },
                                        { label: 'Upload Sessions', icon: 'pi pi-fw pi-upload', routerLink: ['/dashboard/upload-sessions'], tooltip: 'Review document upload sessions' },
                                        { label: 'Access Logs', icon: 'pi pi-fw pi-eye', routerLink: ['/dashboard/document-access-logs'], tooltip: 'Review document access activity' },
                                        { label: 'Audit Events', icon: 'pi pi-fw pi-list', routerLink: ['/dashboard/document-audit-events'], tooltip: 'Review document audit events' }
                                    ]
                                },
                                {
                                    label: 'PickList Items',
                                    icon: 'pi pi-fw pi-list',
                                    routerLink: ['/dashboard/picklistItems/list'],
                                    tooltip: 'Manage PickList item categories and values'
                                },

                                {
                                    label: 'Number sequences',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard/numberSequences/'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },

                                {
                                    label: 'Settings',
                                    icon: 'pi pi-fw pi-sliders-h',
                                    items: [
                                        {
                                            label: 'Tenant Settings',
                                            icon: 'pi pi-fw pi-sliders-h',
                                            routerLink: ['/dashboard/tenant-settings'],
                                            tooltip: 'Configure tenant-wide billing, finance, document, and appearance preferences',
                                            requiredPermission: 'administration.tenantsettings.view'
                                        },
                                        {
                                            label: 'Lease Pricing',
                                            icon: 'pi pi-fw pi-calculator',
                                            routerLink: ['/dashboard/lease-pricing'],
                                            tooltip: 'Choose pricing methods available in the Pricing Simulator',
                                            requiredPermission: 'administration.tenantsettings.view'
                                        },
                                        {
                                            label: 'Tax Configuration',
                                            icon: 'pi pi-fw pi-percentage',
                                            routerLink: ['/dashboard/tax-configuration'],
                                            tooltip: 'Configure tenant tax rules, jurisdictions, and effective dates',
                                            requiredPermission: 'administration.tenantsettings.view'
                                        },
                                         {
                                    label: 'AI settings',
                                    icon: 'pi pi-fw pi-sparkles',
                                    routerLink: ['/dashboard/ai-settings'],
                                    tooltip: 'Configure approved AI models and tenant limits'
                                },
                                    ]
                                }, 
                                {
                                    label: 'AI Usage',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/dashboard/ai-usage'],
                                    tooltip: 'Review tenant AI usage and request operations',
                                    requiredPermission: 'ai.aiusage.view'
                                },

                                {
                                    label: 'Notifications',
                                    icon: 'pi pi-fw pi-send',
                                    items: [
                                         {
                                            label: 'Email Job Queues',
                                            icon: 'pi pi-fw pi-inbox',
                                            routerLink: ['/dashboard/emailJobQueues/'],
                                            tooltip: 'Manage email job queues'
                                        },
                                        {
                                            label: 'Recipient Rules',
                                            icon: 'pi pi-fw pi-users',
                                            routerLink: ['/dashboard/notificationRecipientRules/'],
                                            tooltip: 'Manage recipient resolution rules'
                                        },                                       
                                        {
                                            label: 'Email templates',
                                            icon: 'pi pi-fw pi-envelope',
                                            routerLink: ['/dashboard/tenantNotifications/'],
                                            tooltip: 'Manage tenant email templates'
                                        },
                                        {
                                            label: 'Email Profiles',
                                            icon: 'pi pi-fw pi-send',
                                            routerLink: ['/dashboard', 'emailProfiles'],
                                            tooltip: 'Manage tenant email profiles'
                                        },
                                    ]
                                },
                            ]
                        }
                    ]
                },
                {
                    label: 'Business',
                    icon: 'pi pi-th-large',
                    items: [
                        {
                            label: 'Leasing CRM',
                            icon: 'pi pi-fw pi-users',
                            items: [
                                {
                                    label: 'Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/business/crm/dashboard']
                                },

                                {
                                    label: 'Leads & Activities',
                                    icon: 'pi pi-fw pi-user-plus',
                                    items: [
                                        {
                                            label: 'All Leads',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/crm/leads']
                                        },
                                        {
                                            label: 'New Lead',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/crm/leads/create']
                                        },
                                        {
                                            label: 'My Leads',
                                            icon: 'pi pi-fw pi-user',
                                            routerLink: ['/business/crm/leads/my']
                                        },
                                        {
                                            label: 'Lead Activities',
                                            icon: 'pi pi-fw pi-calendar',
                                            routerLink: ['/business/crm/activities']
                                        }
                                    ]
                                },

                                {
                                    label: 'Opportunities & Requirements',
                                    icon: 'pi pi-fw pi-briefcase',
                                    items: [
                                        {
                                            label: 'Pipeline',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/business/crm/opportunities/pipeline']
                                        },
                                        {
                                            label: 'Opportunities',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/crm/opportunities']
                                        }, 
                                        {
                                            label: 'Lease Requirements',
                                            icon: 'pi pi-fw pi-file-edit',
                                            routerLink: ['/business/crm/leaseRequirements']
                                        }, 
                                        {
                                            label: 'Requirement Assets',
                                            icon: 'pi pi-fw pi-box',
                                            routerLink: ['/business/crm/leaseRequirementAssets']
                                        }
                                    ]
                                },
                                {
                                    label: 'Customer & KYC',
                                    icon: 'pi pi-fw pi-id-card',
                                    items: [
                                        {
                                            label: 'Customers (Parties)',
                                            icon: 'pi pi-fw pi-users',
                                            routerLink: ['/business/parties']
                                        },
                                        {
                                            label: 'New Customer',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/parties/create']
                                        },
                                        {
                                            label: 'Authorised Contacts',
                                            icon: 'pi pi-fw pi-user-edit',
                                            routerLink: ['/business/parties/contacts']
                                        },
                                        {
                                            label: 'Add Authorised Contact',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/parties/contacts/create']
                                        }
                                    ]
                                },
                                {
                                    label: 'Credit Assessment & Approval',
                                    icon: 'pi pi-fw pi-credit-card',
                                    items: [
                                        {
                                            label: 'Credit Applications',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/origination/credit/applications']
                                        },
                                        {
                                            label: 'Credit Assessment',
                                            icon: 'pi pi-fw pi-file-check',
                                            routerLink: ['/business/origination/credit/assessment']
                                        },
                                        {
                                            label: 'Credit Decisions',
                                            icon: 'pi pi-fw pi-check-square',
                                            routerLink: ['/business/origination/credit/decision']
                                        },
                                        {
                                            label: 'Approval Requests',
                                            icon: 'pi pi-fw pi-verified',
                                            routerLink: ['/business/origination/credit/approvals']
                                        },
                                        {
                                            label: 'Credit Conditions',
                                            icon: 'pi pi-fw pi-list-check',
                                            routerLink: ['/business/origination/credit/Conditions']
                                        }
                                    ]
                                },
                                {
                                    label: 'Quotes & Acceptance',
                                    icon: 'pi pi-fw pi-file',
                                    items: [
                                        {
                                            label: 'All Quotes',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/origination/quotes']
                                        },
                                        {
                                            label: 'New Quote',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/origination/quotes/create']
                                        },
                                       /*  {
                                            label: 'Quote Items (Vehicles & Pricing)',
                                            icon: 'pi pi-fw pi-box',
                                            routerLink: ['/business/origination/quotes/assets']
                                        }, */
                                     /*    {
                                            label: 'Quote Services',
                                            icon: 'pi pi-fw pi-briefcase',
                                            routerLink: ['/business/origination/quotes/services']
                                        },
                                        {
                                            label: 'Pricing Scenarios',
                                            icon: 'pi pi-fw pi-calculator',
                                            routerLink: ['/business/origination/quotes/pricing-scenarios']
                                        },
                                        {
                                            label: 'Pricing Schedules',
                                            icon: 'pi pi-fw pi-calendar',
                                            routerLink: ['/business/origination/quotes/pricing-schedules']
                                        }, */
                                        {
                                            label: 'Lease Services',
                                            icon: 'pi pi-fw pi-list-check',
                                            routerLink: ['/business/origination/config/lease-services']
                                        },
                                        {
                                            label: 'Lease Pricing Policies',
                                            icon: 'pi pi-fw pi-sliders-h',
                                            routerLink: ['/business/origination/config/lease-pricing-policies']
                                        },
                                        {
                                            label: 'Quote Acceptances',
                                            icon: 'pi pi-fw pi-check-circle',
                                            routerLink: ['/business/origination/quotes/acceptances']
                                        },
                                        {
                                            label: 'Quote Statuses',
                                            icon: 'pi pi-fw pi-cog',
                                            routerLink: ['/business/origination/config/quote-statuses']
                                        }
                                    ]
                                },
                                {
                                    label: 'Lease Pricing',
                                    icon: 'pi pi-fw pi-calculator',
                                    items: [
                                        {
                                            label: 'Pricing Simulator',
                                            icon: 'pi pi-fw pi-calculator',
                                            routerLink: ['/business/pricing/simulator'],
                                            requiredPermission: 'origination.quote.price'
                                        }
                                    ]
                                },
                                {
                                    label: 'Win & Contract',
                                    icon: 'pi pi-fw pi-file-check',
                                    items: [
                                        {
                                            label: 'Mark Opportunity Won',
                                            icon: 'pi pi-fw pi-trophy',
                                            routerLink: ['/business/crm/opportunities'],
                                            disableRouteActive: true,
                                            tooltip: 'Open the accepted opportunity and set its stage to Won.'
                                        },
                                        {
                                            label: 'Contract Handoffs',
                                            icon: 'pi pi-fw pi-arrow-right-arrow-left',
                                            routerLink: ['/business/origination/handoffs']
                                        },
                                        {
                                            label: 'Create Lease Contract',
                                            icon: 'pi pi-fw pi-plus-circle',
                                            routerLink: ['/contracts/create']
                                        },
                                        {
                                            label: 'All Lease Contracts',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/contracts']
                                        }
                                    ]
                                },

                                {
                                    label: 'Configuration',
                                    icon: 'pi pi-fw pi-cog',
                                    items: [
                                        {
                                            label: 'Credit Statuses',
                                            routerLink: ['/business/origination/config/credit-statuses']
                                        },
                                        {
                                            label: 'Credit Limits',
                                            routerLink: ['/business/origination/credit/limits']
                                        },
                                        {
                                            label: 'Lead Sources',
                                            icon: 'pi pi-fw pi-tags',
                                            routerLink: ['/business/crm/config/lead-sources']
                                        },
                                        {
                                            label: 'Lead Statuses',
                                            icon: 'pi pi-fw pi-list-check',
                                            routerLink: ['/business/crm/config/lead-statuses']
                                        },
                                        {
                                            label: 'Opportunity Stages',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/business/crm/config/opportunity-stages']
                                        },
                                        {
                                            label: 'Quote Statuses',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/business/origination/config/quote-statuses']
                                        }
                                         
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Assets',
                            icon: 'pi pi-fw pi-box',
                            items: [
                                {
                                    label: 'Asset Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/business/assets/dashboard'],
                                    tooltip: 'See your fleet/ actions and costs here'
                                },
                                {
                                    label: 'Asset Worklist',
                                    icon: 'pi pi-fw pi-list',
                                    routerLink: ['/business/assets']
                                },
                                {
                                    label: 'Asset Catalogue',
                                    icon: 'pi pi-fw pi-shopping-bag',
                                    routerLink: ['/business/assets/catalogue'],
                                    requiredPermission: 'asset.assetcatalogueitem.view',
                                    tooltip: 'Create and publish leaseable offerings without creating physical assets'
                                },
                                {
                                    label: 'Create Asset',
                                    icon: 'pi pi-fw pi-plus-circle',
                                    routerLink: ['/business/assets/create']
                                },
                                {
                                    label: 'Acquisition',
                                    icon: 'pi pi-fw pi-shopping-cart',
                                    items: [
                                        {
                                            label: 'Asset Acquisitions',
                                            routerLink: ['/business/assets/acquisitions']
                                        }
                                    ]
                                },
                                {
                                    label: 'Vehicle Assets',
                                    icon: 'pi pi-fw pi-car',
                                    routerLink: ['/business/assets/specialised/vehicles'],
                                    requiredAssetCategoryCode: 'VEHICLE'
                                },
                                {
                                    label: 'IT Assets',
                                    icon: 'pi pi-fw pi-desktop',
                                    routerLink: ['/business/assets/specialised/it'],
                                    requiredAssetCategoryCode: 'IT'
                                },
                                {
                                    label: 'Equipment Assets',
                                    icon: 'pi pi-fw pi-cog',
                                    routerLink: ['/business/assets/specialised/equipment'],
                                    requiredAssetCategoryCode: 'EQUIPMENT'
                                },
                                {
                                    label: 'Property Assets',
                                    icon: 'pi pi-fw pi-building',
                                    routerLink: ['/business/assets/specialised/property'],
                                    requiredAssetCategoryCode: 'PROPERTY'
                                },
                                {
                                    label: 'Classification',
                                    icon: 'pi pi-fw pi-sitemap',
                                    items: [
                                        {
                                            label: 'Asset Categories',
                                            routerLink: ['/business/assets/classification/categories']
                                        },
                                        {
                                            label: 'Asset Types',
                                            routerLink: ['/business/assets/classification/types']
                                        },
                                        {
                                            label: 'Asset Makes',
                                            routerLink: ['/business/assets/classification/makes']
                                        },
                                        {
                                            label: 'Models & Variants',
                                            routerLink: ['/business/assets/classification/models']
                                        },
                                        {
                                            label: 'Asset identifiers',
                                            routerLink: ['/business/assets/classification/identifiers']
                                        },
                                        {
                                            label: 'Asset Warranties',
                                            routerLink: ['/business/assets/warranties']
                                        },

                                        {
                                            label: 'Attribute Definitions',
                                            items: [
                                                {
                                                    label: 'Asset Attribute Definitions',
                                                    routerLink: ['/business/assets/classification/attribute-definitions']
                                                },
                                                {
                                                    label: 'Asset Attribute Options',
                                                    routerLink: ['/business/assets/classification/attribute-options']
                                                },
                                                {
                                                    label: 'Asset Attribute Values',
                                                    routerLink: ['/business/assets/classification/attribute-values']
                                                },
                                                {
                                                    label: 'Asset Statuses',
                                                    routerLink: ['/business/assets/classification/statuses']
                                                },
                                                {
                                                    label: 'Asset Status History',
                                                    routerLink: ['/business/assets/status-history']
                                                },
                                                {
                                                    label: 'Asset Condition Grades',
                                                    routerLink: ['/business/assets/condition-grades']
                                                },
                                                {
                                                    label: 'Asset Ownership History',
                                                    routerLink: ['/business/assets/ownership-history']
                                                },
                                                {
                                                    label: 'Asset Location History',
                                                    routerLink: ['/business/assets/location-history']
                                                }
                                            ]
                                        },

                                        {
                                            label: 'Attribute Options',
                                            routerLink: ['/business/assets/classification/attribute-options']
                                        }
                                    ]
                                },
                                {
                                    label: 'Assignments & Custody',
                                    icon: 'pi pi-fw pi-users',
                                    items: [
                                        {
                                            label: 'Current Assignments',
                                            routerLink: ['/business/assets/assignments']
                                        },
                                        {
                                            label: 'Assign Asset',
                                            routerLink: ['/business/assets/assignments/create']
                                        },
                                        {
                                            label: 'Transfer Custody',
                                            routerLink: ['/business/assets/assignments/transfer']
                                        },
                                        {
                                            label: 'Assignment History',
                                            routerLink: ['/business/assets/assignments/history']
                                        }
                                    ]
                                },
                               /*  {
                                    label: 'Locations & Movements',
                                    icon: 'pi pi-fw pi-map-marker',
                                    items: [
                                        {
                                            label: 'Current Locations',
                                            routerLink: ['/business/assets/locations']
                                        },
                                        {
                                            label: 'Move Asset',
                                            routerLink: ['/business/assets/movements/create']
                                        },
                                        {
                                            label: 'Branch Transfers',
                                            routerLink: ['/business/assets/movements/transfers']
                                        },
                                        {
                                            label: 'Movement History',
                                            routerLink: ['/business/assets/location-history']
                                        }
                                    ]
                                }, */
                                {
                                    label: 'Measures & Readings',
                                    icon: 'pi pi-fw pi-chart-line',
                                    items: [
                                        {
                                            label: 'Measure Definitions',
                                            routerLink: ['/business/assets/measures/definitions']
                                        },
                                        {
                                            label: 'Record Reading',
                                            routerLink: ['/business/assets/measures/readings/create']
                                        },
                                        {
                                            label: 'Reading History',
                                            routerLink: ['/business/assets/measures/readings']
                                        }
                                    ]
                                },
                                {
                                    label: 'Inspections',
                                    icon: 'pi pi-fw pi-check-square',
                                    items: [
                                        {
                                            label: 'Inspection Worklist',
                                            routerLink: ['/business/assets/inspections']
                                        },
                                        {
                                            label: 'Create Inspection',
                                            routerLink: ['/business/assets/inspections/create']
                                        },
                                        {
                                            label: 'Condition Grades',
                                            routerLink: ['/business/assets/condition-grades']
                                        }
                                    ]
                                },
                                {
                                    label: 'Compliance',
                                    icon: 'pi pi-fw pi-verified',
                                    items: [
                                        {
                                            label: 'Compliance Dashboard',
                                            routerLink: ['/business/assets/compliance']
                                        },
                                        {
                                            label: 'Compliance Types',
                                            routerLink: ['/business/assets/compliance/types']
                                        },
                                        {
                                            label: 'Certificates & Permits',
                                            routerLink: ['/business/assets/compliance/records']
                                        },
                                        {
                                            label: 'Expiry Worklist',
                                            routerLink: ['/business/assets/compliance/expiring']
                                        }
                                    ]
                                },
                                {
                                    label: 'Asset documents',
                                    icon: 'pi pi-fw pi-folder',
                                    routerLink: ['/business/assets'],
                                    requiredPermission: 'document.document.view',
                                    tooltip: 'Open an asset and use its Documents section to upload against active document requirements.'
                                },
                                {
                                    label: 'Valuations',
                                    icon: 'pi pi-fw pi-chart-line',
                                    items: [
                                        {
                                            label: 'Asset Valuations',
                                            routerLink: ['/business/assets/valuations']
                                        }
                                    ]
                                },
                                {
                                    label: 'Warranty & Insurance',
                                    icon: 'pi pi-fw pi-shield',
                                    items: [
                                        {
                                            label: 'Insurance',
                                            routerLink: ['/business/assets/insurance']
                                        }
                                    ]
                                },
                                {
                                    label: 'Lifecycle History',
                                    icon: 'pi pi-fw pi-history',
                                    items: [
                                        {
                                            label: 'Asset Lifecycle Events',
                                            routerLink: ['/business/assets/lifecycle']
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Procurement',
                            icon: 'pi pi-fw pi-shopping-cart',
                            items: [
                                // =========================================================
                                // PROCUREMENT OVERVIEW
                                // =========================================================
                                {
                                    label: 'Procurement Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/business/procurement/dashboard']
                                }, 
                                // =========================================================
                                // SUPPLIERS
                                // =========================================================
                                {
                                    label: 'Suppliers',
                                    icon: 'pi pi-fw pi-building',
                                    items: [
                                        {
                                            label: 'Supplier List',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/suppliers']
                                        },
                                        {
                                            label: 'Supplier Qualification',
                                            icon: 'pi pi-fw pi-check-circle',
                                            routerLink: ['/business/procurement/suppliers/qualification']
                                        },
                                        {
                                            label: 'Supplier Service Areas',
                                            icon: 'pi pi-fw pi-map',
                                            routerLink: ['/business/procurement/suppliers/service-areas']
                                        }
                                    ]
                                },

                                // =========================================================
                                // PURCHASE REQUISITIONS
                                // =========================================================
                                {
                                    label: 'Purchase Requisitions',
                                    icon: 'pi pi-fw pi-file-edit',
                                    items: [
                                        {
                                            label: 'All Requisitions',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/requisitions']
                                        },
                                        {
                                            label: 'Create Requisition',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/procurement/requisitions/create']
                                        },
                                        {
                                            label: 'Pending Approval',
                                            icon: 'pi pi-fw pi-clock',
                                            routerLink: ['/business/procurement/requisitions/pending-approval']
                                        }
                                    ]
                                },

                                // =========================================================
                                // SOURCING / RFQ
                                // =========================================================
                                {
                                    label: 'Sourcing & RFQ',
                                    icon: 'pi pi-fw pi-send',
                                    items: [
                                        {
                                            label: 'RFQs',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/rfqs']
                                        },
                                        {
                                            label: 'Create RFQ',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/procurement/rfqs/create']
                                        },
                                        {
                                            label: 'RFQ Supplier Assignments',
                                            icon: 'pi pi-fw pi-send',
                                            routerLink: ['/business/procurement/rfqs/suppliers']
                                        },
                                        {
                                            label: 'Supplier Quotations',
                                            icon: 'pi pi-fw pi-comments',
                                            routerLink: ['/business/procurement/supplier-quotations']
                                        },
                                        {
                                            label: 'Quotation Comparison',
                                            icon: 'pi pi-fw pi-table',
                                            routerLink: ['/business/procurement/quotation-comparison']
                                        },
                                        {
                                            label: 'Supplier Awards',
                                            icon: 'pi pi-fw pi-trophy',
                                            routerLink: ['/business/procurement/awards']
                                        }
                                    ]
                                },

                                // =========================================================
                                // PURCHASE ORDERS
                                // =========================================================
                                {
                                    label: 'Purchase Orders',
                                    icon: 'pi pi-fw pi-shopping-bag',
                                    items: [
                                        {
                                            label: 'All Purchase Orders',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/purchase-orders']
                                        },
                                        {
                                            label: 'Create Purchase Order',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/procurement/purchase-orders/create']
                                        },
                                        {
                                            label: 'Pending Approval',
                                            icon: 'pi pi-fw pi-clock',
                                            routerLink: ['/business/procurement/purchase-orders/pending-approval']
                                        },
                                        {
                                            label: 'Supplier Acknowledgements',
                                            icon: 'pi pi-fw pi-check-square',
                                            routerLink: ['/business/procurement/purchase-orders/acknowledgements']
                                        },
                                        {
                                            label: 'PO Amendments',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/business/procurement/purchase-orders/amendments']
                                        }
                                    ]
                                },

                                // =========================================================
                                // RECEIPTS & INSPECTION
                                // =========================================================
                                {
                                    label: 'Receipts & Inspection',
                                    icon: 'pi pi-fw pi-box',
                                    items: [
                                        {
                                            label: 'Supplier Deliveries',
                                            icon: 'pi pi-fw pi-truck',
                                            routerLink: ['/business/procurement/supplier-deliveries']
                                        },
                                        {
                                            label: 'Goods Receipts',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/goods-receipts']
                                        },
                                        {
                                            label: 'Receive Goods',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/procurement/goods-receipts/create']
                                        },
                                        {
                                            label: 'Goods Receipt Serials',
                                            icon: 'pi pi-fw pi-barcode',
                                            routerLink: ['/business/procurement/goods-receipts/serials']
                                        },
                                        {
                                            label: 'Service Receipts',
                                            icon: 'pi pi-fw pi-wrench',
                                            routerLink: ['/business/procurement/service-receipts']
                                        },
                                        {
                                            label: 'Pending Inspection',
                                            icon: 'pi pi-fw pi-search',
                                            routerLink: ['/business/procurement/inspections']
                                        },
                                        {
                                            label: 'Rejected / Returned',
                                            icon: 'pi pi-fw pi-times-circle',
                                            routerLink: ['/business/procurement/receipts/rejected']
                                        }
                                    ]
                                },

                                // =========================================================
                                // ASSET ACQUISITION
                                // =========================================================
                                {
                                    label: 'Asset Acquisition',
                                    icon: 'pi pi-fw pi-desktop',
                                    items: [
                                        {
                                            label: 'Pending Asset Creation',
                                            icon: 'pi pi-fw pi-hourglass',
                                            routerLink: ['/business/procurement/asset-acquisition/pending']
                                        },
                                        {
                                            label: 'Acquisition Handoffs',
                                            icon: 'pi pi-fw pi-arrow-right-arrow-left',
                                            routerLink: ['/business/procurement/asset-acquisition/handoffs']
                                        }
                                    ]
                                },

                                // =========================================================
                                // SUPPLIER INVOICES & MATCHING
                                // =========================================================
                                {
                                    label: 'Supplier Invoices',
                                    icon: 'pi pi-fw pi-receipt',
                                    items: [
                                        {
                                            label: 'All Supplier Invoices',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/supplier-invoices']
                                        },
                                        {
                                            label: 'Capture Invoice',
                                            icon: 'pi pi-fw pi-plus',
                                            routerLink: ['/business/procurement/supplier-invoices/create']
                                        },
                                        {
                                            label: 'Invoice Matching',
                                            icon: 'pi pi-fw pi-check-square',
                                            routerLink: ['/business/procurement/invoice-matching']
                                        },
                                        {
                                            label: 'Match Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-triangle',
                                            routerLink: ['/business/procurement/invoice-matching/exceptions']
                                        },
                                        {
                                            label: 'Ready for AP',
                                            icon: 'pi pi-fw pi-forward',
                                            routerLink: ['/business/procurement/supplier-invoices/ap-handoff']
                                        }
                                    ]
                                },

                                // =========================================================
                                // APPROVALS
                                // =========================================================
                                {
                                    label: 'Approvals',
                                    icon: 'pi pi-fw pi-verified',
                                    items: [
                                        {
                                            label: 'My Pending Approvals',
                                            icon: 'pi pi-fw pi-clock',
                                            routerLink: ['/business/procurement/approvals/pending']
                                        },
                                        {
                                            label: 'Approval History',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/business/procurement/approvals/history']
                                        }
                                    ]
                                },

                                // =========================================================
                                // REPORTS
                                // =========================================================
                                {
                                    label: 'Reports',
                                    icon: 'pi pi-fw pi-chart-line',
                                    items: [
                                        {
                                            label: 'Procurement Spend',
                                            icon: 'pi pi-fw pi-chart-bar',
                                            routerLink: ['/business/procurement/reports/spend']
                                        },
                                        {
                                            label: 'Supplier Performance',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/business/procurement/reports/supplier-performance']
                                        },
                                        {
                                            label: 'Open Requisitions',
                                            icon: 'pi pi-fw pi-file',
                                            routerLink: ['/business/procurement/reports/open-requisitions']
                                        },
                                        {
                                            label: 'Open Purchase Orders',
                                            icon: 'pi pi-fw pi-shopping-cart',
                                            routerLink: ['/business/procurement/reports/open-pos']
                                        },
                                        {
                                            label: 'Receipt Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-circle',
                                            routerLink: ['/business/procurement/reports/receipt-exceptions']
                                        },
                                        {
                                            label: 'Invoice Match Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-triangle',
                                            routerLink: ['/business/procurement/reports/match-exceptions']
                                        }
                                    ]
                                },

                                // =========================================================
                                // CONFIGURATION
                                // =========================================================
                                {
                                    label: 'Configuration',
                                    icon: 'pi pi-fw pi-cog',
                                    items: [
                                        {
                                            label: 'Requisition Statuses',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/config/requisition-statuses']
                                        },
                                        {
                                            label: 'RFQ Statuses',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/config/rfq-statuses']
                                        },
                                        {
                                            label: 'PO Statuses',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/config/po-statuses']
                                        },
                                        {
                                            label: 'Receipt Statuses',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/config/receipt-statuses']
                                        },
                                        {
                                            label: 'Invoice Match Statuses',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/business/procurement/config/invoice-match-statuses']
                                        },
                                        {
                                            label: 'Procurement Policies',
                                            icon: 'pi pi-fw pi-sliders-h',
                                            routerLink: ['/business/procurement/config/policies']
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Lease Contracts',
                            icon: 'pi pi-file-edit',
                            items: [
                                {
                                    label: 'Dashboard',
                                    icon: 'pi pi-chart-bar',
                                    routerLink: ['/contracts/dashboard']
                                },
                                {
                                    label: 'All Contracts',
                                    icon: 'pi pi-list',
                                    routerLink: ['/contracts']
                                },
                              /*   {
                                    label: 'Create Contract',
                                    icon: 'pi pi-plus-circle',
                                    routerLink: ['/contracts/create']
                                }, */
                           /*      {
                                    label: 'Contract work',
                                    icon: 'pi pi-briefcase',
                                    items: [
                                        {
                                            label: 'Draft Contracts',
                                            icon: 'pi pi-pencil',
                                            routerLink: ['/contracts/drafts']
                                        },
                                        {
                                            label: 'Pending Approval',
                                            icon: 'pi pi-clock',
                                            routerLink: ['/contracts/pending-approval']
                                        },
                                        {
                                            label: 'Pending Execution',
                                            icon: 'pi pi-file-signature',
                                            routerLink: ['/contracts/pending-execution']
                                        },
                                        {
                                            label: 'Pending Activation',
                                            icon: 'pi pi-play-circle',
                                            routerLink: ['/contracts/pending-activation']
                                        },
                                        {
                                            label: 'Active Contracts',
                                            icon: 'pi pi-check-circle',
                                            routerLink: ['/contracts/active']
                                        }
                                    ]
                                }, */
                                {
                                    label: 'Approvals',
                                    icon: 'pi pi-check-circle',
                                    items: [
                                        {
                                            label: 'My Approvals',
                                            icon: 'pi pi-inbox',
                                            routerLink: ['/contracts/approvals/my-queue']
                                        },
                                        {
                                            label: 'Contract Approvals',
                                            icon: 'pi pi-file-check',
                                            routerLink: ['/contracts/approvals/contracts']
                                        },
                                        {
                                            label: 'Approval Actions',
                                            icon: 'pi pi-check',
                                            routerLink: ['/contracts/approvals/actions']
                                        },
                                        {
                                            label: 'Amendment Approvals',
                                            icon: 'pi pi-pencil',
                                            routerLink: ['/contracts/approvals/amendments']
                                        },
                                        {
                                            label: 'Termination Approvals',
                                            icon: 'pi pi-times-circle',
                                            routerLink: ['/contracts/approvals/terminations']
                                        },
                                        {
                                            label: 'Waiver Approvals',
                                            icon: 'pi pi-exclamation-triangle',
                                            routerLink: ['/contracts/approvals/waivers']
                                        },
                                        {
                                            label: 'Approval History',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/approvals/history']
                                        }
                                    ]
                                },
                                {
                                    label: 'Define contract',
                                    icon: 'pi pi-sliders-h',
                                    items: [
                                      /*   {
                                            label: 'Parties',
                                            icon: 'pi pi-users',
                                            routerLink: ['/contracts/parties']
                                        },
                                        {
                                            label: 'Commercial Terms',
                                            icon: 'pi pi-percentage',
                                            routerLink: ['/contracts/terms']
                                        },
                                        {
                                            label: 'Charges & Fees',
                                            icon: 'pi pi-wallet',
                                            routerLink: ['/contracts/charges']
                                        }, */
                                        {
                                            label: 'Security Deposits',
                                            icon: 'pi pi-shield',
                                            routerLink: ['/contracts/deposits']
                                        },
                                        {
                                            label: 'Payment Schedules',
                                            icon: 'pi pi-calendar',
                                            routerLink: ['/contracts/payment-schedules']
                                        },
                                        {
                                            label: 'Scheduled Payments',
                                            icon: 'pi pi-list',
                                            routerLink: ['/contracts/payment-schedules/lines']
                                        },
                                        {
                                            label: 'Conditions',
                                            icon: 'pi pi-check-square',
                                            routerLink: ['/contracts/conditions']
                                        },
                                        {
                                            label: 'Contract Obligations',
                                            icon: 'pi pi-clipboard',
                                            routerLink: ['/contracts/obligations']
                                        }
                                    ]
                                },
                             /*    {
                                    label: 'Assets',
                                    icon: 'pi pi-box',
                                    items: [
                                        {
                                            label: 'All Contract Assets',
                                            icon: 'pi pi-box',
                                            routerLink: ['/contracts/assets']
                                        },
                                        {
                                            label: 'Pending Allocation',
                                            icon: 'pi pi-clock',
                                            routerLink: ['/contracts/assets/pending-allocation']
                                        },
                                        {
                                            label: 'Allocated Assets',
                                            icon: 'pi pi-link',
                                            routerLink: ['/contracts/assets/allocated']
                                        },
                                        {
                                            label: 'Asset Replacement',
                                            icon: 'pi pi-sync',
                                            routerLink: ['/contracts/assets/replacement']
                                        },
                                        {
                                            label: 'Allocation History',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/assets/history']
                                        },
                                        {
                                            label: 'Asset Release',
                                            icon: 'pi pi-sign-out',
                                            routerLink: ['/contracts/assets/release']
                                        }
                                    ]
                                }, */
                              /*   {
                                    label: 'Documents & Signing',
                                    icon: 'pi pi-file',
                                    items: [
                                        {
                                            label: 'Document Packs',
                                            icon: 'pi pi-folder',
                                            routerLink: ['/contracts/document-packs']
                                        },
                                        {
                                            label: 'Contract Documents',
                                            icon: 'pi pi-file-pdf',
                                            routerLink: ['/contracts/documents']
                                        },
                                        {
                                            label: 'Generate Agreement',
                                            icon: 'pi pi-file-export',
                                            routerLink: ['/contracts/documents/generate']
                                        },
                                        {
                                            label: 'Send for Signature',
                                            icon: 'pi pi-send',
                                            routerLink: ['/contracts/execution/send']
                                        },
                                        {
                                            label: 'Execution Tracker',
                                            icon: 'pi pi-file-signature',
                                            routerLink: ['/contracts/execution']
                                        },
                                        {
                                            label: 'Execution Parties',
                                            icon: 'pi pi-users',
                                            routerLink: ['/contracts/execution/parties']
                                        },
                                        {
                                            label: 'Executed Contracts',
                                            icon: 'pi pi-check-square',
                                            routerLink: ['/contracts/executed']
                                        }
                                    ]
                                }, */
                              /*   {
                                    label: 'Activation & Checklist',
                                    icon: 'pi pi-verified',
                                    items: [
                                        {
                                            label: 'Conditions Checklist',
                                            icon: 'pi pi-list-check',
                                            routerLink: ['/contracts/conditions/checklist']
                                        },
                                        {
                                            label: 'Pending Conditions',
                                            icon: 'pi pi-exclamation-circle',
                                            routerLink: ['/contracts/conditions/pending']
                                        },
                                        {
                                            label: 'Condition Evidence',
                                            icon: 'pi pi-paperclip',
                                            routerLink: ['/contracts/conditions/evidence']
                                        },
                                        {
                                            label: 'Waiver Requests',
                                            icon: 'pi pi-exclamation-triangle',
                                            routerLink: ['/contracts/conditions/waivers']
                                        },
                                        {
                                            label: 'Activation Readiness',
                                            icon: 'pi pi-check-circle',
                                            routerLink: ['/contracts/activation-readiness']
                                        },
                                        {
                                            label: 'Ready for Activation',
                                            icon: 'pi pi-check-circle',
                                            routerLink: ['/contracts/activation/ready']
                                        },
                                        {
                                            label: 'Activation Exceptions',
                                            icon: 'pi pi-exclamation-circle',
                                            routerLink: ['/contracts/activation/exceptions']
                                        }, 
                                        {
                                            label: 'Activation History',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/activation/history']
                                        },
                                        {
                                            label: 'Handoff Status',
                                            icon: 'pi pi-directions-alt',
                                            routerLink: ['/contracts/handoffs']
                                        }
                                    ]
                                },*/
                                {
                                    label: 'Manage Contracts',
                                    icon: 'pi pi-cog',
                                    items: [
                                        {
                                            label: 'Active Contract Overview',
                                            icon: 'pi pi-briefcase',
                                            routerLink: ['/contracts/in-life']
                                        },
                                        {
                                            label: 'Create Amendment',
                                            icon: 'pi pi-plus',
                                            routerLink: ['/contracts/amendments/create']
                                        },
                                        {
                                            label: 'All Amendments',
                                            icon: 'pi pi-list',
                                            routerLink: ['/contracts/amendments']
                                        },
                                        {
                                            label: 'Amendment History',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/amendments/history']
                                        },
                                        {
                                            label: 'Amendment Changes',
                                            icon: 'pi pi-pencil',
                                            routerLink: ['/contracts/amendments/changes']
                                        },
                                        {
                                            label: 'Suspensions',
                                            icon: 'pi pi-pause-circle',
                                            routerLink: ['/contracts/suspensions']
                                        },
                                        {
                                            label: 'Contract Obligations',
                                            icon: 'pi pi-clipboard',
                                            routerLink: ['/contracts/obligations/worklist']
                                        },
                                        {
                                            label: 'Obligation Events',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/obligations/events']
                                        },
                                        {
                                            label: 'Notices',
                                            icon: 'pi pi-envelope',
                                            routerLink: ['/contracts/notices']
                                        }
                                    ]
                                },
                                {
                                    label: 'Renewals & Expiry',
                                    icon: 'pi pi-replay',
                                    items: [
                                        {
                                            label: 'Expiring Contracts',
                                            icon: 'pi pi-calendar-times',
                                            routerLink: ['/contracts/maturity/upcoming']
                                        },
                                        {
                                            label: 'Renewal Options',
                                            icon: 'pi pi-refresh',
                                            routerLink: ['/contracts/renewals']
                                        },
                                        {
                                            label: 'Extension Requests',
                                            icon: 'pi pi-calendar-plus',
                                            routerLink: ['/contracts/extensions']
                                        },
                                        {
                                            label: 'Purchase Options',
                                            icon: 'pi pi-shopping-cart',
                                            routerLink: ['/contracts/purchase-options']
                                        },
                                        {
                                            label: 'Returns Due',
                                            icon: 'pi pi-undo',
                                            routerLink: ['/contracts/asset-return/due']
                                        }
                                    ]
                                },
                                {
                                    label: 'End a Contract',
                                    icon: 'pi pi-times-circle',
                                    items: [
                                        {
                                            label: 'Termination Requests',
                                            icon: 'pi pi-file-edit',
                                            routerLink: ['/contracts/terminations']
                                        },
                                        {
                                            label: 'Early Terminations',
                                            icon: 'pi pi-fast-forward',
                                            routerLink: ['/contracts/terminations/early']
                                        },
                                        {
                                            label: 'Termination Charges',
                                            icon: 'pi pi-money-bill',
                                            routerLink: ['/contracts/terminations/charges']
                                        },
                                        {
                                            label: 'Asset Return Instructions',
                                            icon: 'pi pi-reply',
                                            routerLink: ['/contracts/asset-return']
                                        },
                                        {
                                            label: 'Pending Closure',
                                            icon: 'pi pi-lock-open',
                                            routerLink: ['/contracts/closure/pending']
                                        },
                                        {
                                            label: 'Closed Contracts',
                                            icon: 'pi pi-lock',
                                            routerLink: ['/contracts/closed']
                                        }
                                    ]
                                },
                            /*     {
                                    label: 'Activity & Audit',
                                    icon: 'pi pi-search',
                                    items: [
                                        {
                                            label: 'Contract Events',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/events']
                                        },
                                        {
                                            label: 'Handoff Monitor',
                                            icon: 'pi pi-share-alt',
                                            routerLink: ['/contracts/handoffs/monitor']
                                        },
                                        {
                                            label: 'Failed Handoffs',
                                            icon: 'pi pi-exclamation-triangle',
                                            routerLink: ['/contracts/handoffs/failed']
                                        },
                                        {
                                            label: 'External References',
                                            icon: 'pi pi-external-link',
                                            routerLink: ['/contracts/external-references']
                                        },
                                        {
                                            label: 'Contract Audit Trail',
                                            icon: 'pi pi-history',
                                            routerLink: ['/contracts/audit']
                                        }
                                    ]
                                }, */
                                {
                                    label: 'Configurations',
                                    icon: 'pi pi-cog',
                                    items: [
                                        {
                                            label: 'Contract Statuses',
                                            icon: 'pi pi-list',
                                            routerLink: ['/contracts/config/statuses']
                                        },
                                       /*  {
                                            label: 'Contract Numbering',
                                            icon: 'pi pi-sort-numeric-up',
                                            routerLink: ['/contracts/config/numbering']
                                        },
                                        {
                                            label: 'Contract Templates',
                                            icon: 'pi pi-file',
                                            routerLink: ['/contracts/config/templates']
                                        },
                                        {
                                            label: 'Condition Types',
                                            icon: 'pi pi-check-square',
                                            routerLink: ['/contracts/config/condition-types']
                                        },
                                        {
                                            label: 'Charge Types',
                                            icon: 'pi pi-wallet',
                                            routerLink: ['/contracts/config/charge-types']
                                        },
                                        {
                                            label: 'Lease Types',
                                            icon: 'pi pi-tags',
                                            routerLink: ['/contracts/config/lease-types']
                                        },
                                        {
                                            label: 'Payment Frequencies',
                                            icon: 'pi pi-calendar',
                                            routerLink: ['/contracts/config/payment-frequency']
                                        },
                                        {
                                            label: 'Termination Reasons',
                                            icon: 'pi pi-times',
                                            routerLink: ['/contracts/config/termination-reasons']
                                        },
                                        {
                                            label: 'Approval Rules',
                                            icon: 'pi pi-sitemap',
                                            routerLink: ['/contracts/config/approval-rules']
                                        } */
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Billing & Finance',
                            icon: 'pi pi-fw pi-wallet',
                            items: [
                                {
                                    label: 'Asset Funding',
                                    icon: 'pi pi-fw pi-money-bill',
                                    routerLink: ['/billing-finance/funding'],
                                    requiredPermission: 'finance.assetfunding.view'
                                },
                                { label: 'Asset Accounting', icon: 'pi pi-fw pi-calculator', routerLink: ['/billing-finance/asset-accounting'], requiredPermission: 'finance.journalentry.view' },
                                {
                                    label: 'Dashboard',
                                    icon: 'pi pi-fw pi-chart-bar',
                                    routerLink: ['/billing-finance/dashboard']
                                },
                                 {
                                            label: 'Billing Runs',
                                            icon: 'pi pi-fw pi-play-circle',
                                            routerLink: ['/billing-finance/billing/runs']
                                        },
                              /*   {
                                    label: 'Billing',
                                    icon: 'pi pi-fw pi-calendar',
                                    items: [
                                       {
                                            label: 'Billing Workbench',
                                            icon: 'pi pi-fw pi-desktop',
                                            routerLink: ['/billing-finance/billing/workbench']
                                        },  
                                       
                                         {
                                            label: 'Billing Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-triangle',
                                            routerLink: ['/billing-finance/billing/exceptions']
                                        }, 
                                        {
                                            label: 'Billing History',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/billing-finance/billing/history']
                                        } 
                                    ]
                                }, */
                                {
                                    label: 'Invoices',
                                    icon: 'pi pi-fw pi-file',
                                    items: [
                                        {
                                            label: 'Customer Invoices',
                                            icon: 'pi pi-fw pi-file',
                                            routerLink: ['/billing-finance/invoices']
                                        },
                                       /*  {
                                            label: 'Invoice Lines',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/invoices/lines']
                                        },
                                        {
                                            label: 'Invoice Taxes',
                                            icon: 'pi pi-fw pi-percentage',
                                            routerLink: ['/billing-finance/invoices/taxes']
                                        },
                                        {
                                            label: 'Draft Invoices',
                                            icon: 'pi pi-fw pi-pencil',
                                            routerLink: ['/billing-finance/invoices/drafts']
                                        },
                                        {
                                            label: 'Pending Approval',
                                            icon: 'pi pi-fw pi-clock',
                                            routerLink: ['/billing-finance/invoices/pending-approval']
                                        },
                                        {
                                            label: 'Issued Invoices',
                                            icon: 'pi pi-fw pi-check-circle',
                                            routerLink: ['/billing-finance/invoices/issued']
                                        }, */
                                        {
                                            label: 'Credit Notes',
                                            icon: 'pi pi-fw pi-minus-circle',
                                            routerLink: ['/billing-finance/credit-notes']
                                        },
                                     /*    {
                                            label: 'Credit Note Lines',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/credit-notes/lines']
                                        }, */
                                        {
                                            label: 'Debit Notes',
                                            icon: 'pi pi-fw pi-plus-circle',
                                            routerLink: ['/billing-finance/debit-notes']
                                        },
                                       /*  {
                                            label: 'Debit Note Lines',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/debit-notes/lines']
                                        } */
                                    ]
                                },
                                {
                                    label: 'Receivables',
                                    icon: 'pi pi-fw pi-money-bill',
                                    items: [
                                        {
                                            label: 'Accounts Receivable',
                                            icon: 'pi pi-fw pi-wallet',
                                            routerLink: ['/billing-finance/receivables']
                                        },
                                        {
                                            label: 'Open Items',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/receivables/open']
                                        },
                                        {
                                            label: 'Overdue Receivables',
                                            icon: 'pi pi-fw pi-exclamation-circle',
                                            routerLink: ['/billing-finance/receivables/overdue']
                                        },
                                        {
                                            label: 'Ageing Analysis',
                                            icon: 'pi pi-fw pi-chart-bar',
                                            routerLink: ['/billing-finance/receivables/ageing']
                                        },
                                        {
                                            label: 'Disputed / On Hold',
                                            icon: 'pi pi-fw pi-pause-circle',
                                            routerLink: ['/billing-finance/receivables/disputed']
                                        },
                                        {
                                            label: 'Customer Statements',
                                            icon: 'pi pi-fw pi-file-export',
                                            routerLink: ['/billing-finance/customer-statements']
                                        }
                                    ]
                                },
                                {
                                    label: 'Payments & Receipts',
                                    icon: 'pi pi-fw pi-credit-card',
                                    items: [
                                        {
                                            label: 'Payment Receipts',
                                            icon: 'pi pi-fw pi-money-bill',
                                            routerLink: ['/billing-finance/payments/receipts']
                                        },
                                        {
                                            label: 'Unapplied Receipts',
                                            icon: 'pi pi-fw pi-question-circle',
                                            routerLink: ['/billing-finance/payments/unapplied']
                                        },
                                        {
                                            label: 'Payment Allocation',
                                            icon: 'pi pi-fw pi-share-alt',
                                            routerLink: ['/billing-finance/payments/allocation']
                                        },
                                        {
                                            label: 'Allocation History',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/billing-finance/payments/allocation-history']
                                        },
                                        {
                                            label: 'Reversed Receipts',
                                            icon: 'pi pi-fw pi-undo',
                                            routerLink: ['/billing-finance/payments/reversed']
                                        }
                                    ]
                                },
                                {
                                    label: 'Payables', icon: 'pi pi-fw pi-wallet', items: [
                                        { label: 'Supplier Payables', icon: 'pi pi-fw pi-building', routerLink: ['/billing-finance/payables'] },
                                        { label: 'Service Provider Payables', icon: 'pi pi-fw pi-wrench', routerLink: ['/billing-finance/payables'] },
                                        { label: 'Insurance Payables', icon: 'pi pi-fw pi-shield', routerLink: ['/billing-finance/payables'] },
                                        { label: 'Outgoing Payments', icon: 'pi pi-fw pi-send', routerLink: ['/billing-finance/payables'] }
                                    ]
                                },
                                {
                                    label: 'Deposits',
                                    icon: 'pi pi-fw pi-inbox',
                                    items: [
                                        {
                                            label: 'Customer Deposits',
                                            icon: 'pi pi-fw pi-wallet',
                                            routerLink: ['/billing-finance/deposits']
                                        },
                                        {
                                            label: 'Deposit Transactions',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/deposits/transactions']
                                        },
                                       /*  {
                                            label: 'Deposit Utilization',
                                            icon: 'pi pi-fw pi-arrow-right',
                                            routerLink: ['/billing-finance/deposits/utilization']
                                        },
                                        {
                                            label: 'Deposit Refunds',
                                            icon: 'pi pi-fw pi-replay',
                                            routerLink: ['/billing-finance/deposits/refunds']
                                        },
                                        {
                                            label: 'Deposit Forfeitures',
                                            icon: 'pi pi-fw pi-times-circle',
                                            routerLink: ['/billing-finance/deposits/forfeitures']
                                        } */
                                    ]
                                },
                                {
                                    label: 'Accounting',
                                    icon: 'pi pi-fw pi-calculator',
                                    items: [
                                        {
                                            label: 'Accounting Events',
                                            icon: 'pi pi-fw pi-bolt',
                                            routerLink: ['/billing-finance/accounting/events']
                                        },
                                        {
                                            label: 'Journal Entries',
                                            icon: 'pi pi-fw pi-book',
                                            routerLink: ['/billing-finance/accounting/journal-entries']
                                        },
                                        {
                                            label: 'Create Journal Entry',
                                            icon: 'pi pi-plus',
                                            routerLink: ['/billing-finance/accounting/create-journal-entry']
                                        },
                                        {
                                            label: 'Journal Entry Lines',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/accounting/journals/lines']
                                        },
                                        {
                                            label: 'Posting Workbench',
                                            icon: 'pi pi-fw pi-send',
                                            routerLink: ['/billing-finance/accounting/posting']
                                        },
                                        {
                                            label: 'Posting Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-triangle',
                                            routerLink: ['/billing-finance/accounting/posting-exceptions']
                                        },
                                        {
                                            label: 'Posting History',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/billing-finance/accounting/posting-history']
                                        },
                                        {
                                            label: 'Financial Ledgers',
                                            icon: 'pi pi-fw pi-book',
                                            requiredPermission: 'finance.financialledger.view',
                                            items: [
                                                { label: 'Party Accounts', icon: 'pi pi-fw pi-users', routerLink: ['/billing-finance/financial-ledgers/party'] },
                                                { label: 'Asset User Accounts', icon: 'pi pi-fw pi-user', routerLink: ['/billing-finance/financial-ledgers/asset-users'] },
                                                { label: 'General Ledger', icon: 'pi pi-fw pi-list', routerLink: ['/billing-finance/financial-ledgers/general'] },
                                                { label: 'Asset Ledger', icon: 'pi pi-fw pi-box', routerLink: ['/billing-finance/financial-ledgers/assets'] },
                                                { label: 'Bank Book', icon: 'pi pi-fw pi-building-columns', routerLink: ['/billing-finance/financial-ledgers/bank-book'] },
                                                { label: 'Cash Book', icon: 'pi pi-fw pi-money-bill', routerLink: ['/billing-finance/financial-ledgers/cash-book'] },
                                                { label: 'Outstanding Statements', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/billing-finance/financial-ledgers/outstanding'] }
                                            ]
                                        }
                                    ]
                                },
                                {
                                    label: 'Financial Reports',
                                    icon: 'pi pi-fw pi-chart-line',
                                    requiredPermission: 'finance.financialreports.view',
                                    items: [
                                        { label: 'Accounting Dashboard', icon: 'pi pi-fw pi-chart-line', routerLink: ['/billing-finance/financial-reports/dashboard'] },
                                        { label: 'Trial Balance', icon: 'pi pi-fw pi-table', routerLink: ['/billing-finance/financial-reports/trial-balance'] },
                                        { label: 'Income & Expense Statement', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/billing-finance/financial-reports/profit-loss'] },
                                        { label: 'Balance Sheet', icon: 'pi pi-fw pi-wallet', routerLink: ['/billing-finance/financial-reports/balance-sheet'] },
                                        { label: 'Receivables Ageing', icon: 'pi pi-fw pi-calendar-clock', routerLink: ['/billing-finance/receivables/ageing'] },
                                        { label: 'Payables Ageing', icon: 'pi pi-fw pi-calendar-clock', routerLink: ['/billing-finance/financial-ledgers/outstanding'], queryParams: { view: 'PAYABLES' } },
                                        { label: 'Outstanding Statements', icon: 'pi pi-fw pi-list', routerLink: ['/billing-finance/financial-ledgers/outstanding'] }
                                    ]
                                },
                                {
                                    label: 'Bank & Reconciliation',
                                    icon: 'pi pi-fw pi-building-columns',
                                    items: [
                                        {
                                            label: 'Bank Statements',
                                            icon: 'pi pi-fw pi-file',
                                            routerLink: ['/billing-finance/bank/statements']
                                        },
                                        {
                                            label: 'Bank Transactions',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/bank/transactions']
                                        },
                                        {
                                            label: 'Reconciliation Workbench',
                                            icon: 'pi pi-fw pi-sync',
                                            routerLink: ['/billing-finance/reconciliation']
                                        },
                                        {
                                            label: 'Unmatched Transactions',
                                            icon: 'pi pi-fw pi-exclamation-circle',
                                            routerLink: ['/billing-finance/reconciliation/unmatched']
                                        },
                                        {
                                            label: 'Reconciliation History',
                                            icon: 'pi pi-fw pi-history',
                                            routerLink: ['/billing-finance/reconciliation/history']
                                        }
                                    ]
                                },
                                {
                                    label: 'Finance Control',
                                    icon: 'pi pi-fw pi-shield',
                                    items: [
                                        {
                                            label: 'Finance Approvals',
                                            icon: 'pi pi-fw pi-check-square',
                                            routerLink: ['/billing-finance/control/approvals']
                                        },
                                        {
                                            label: 'Approval Actions',
                                            icon: 'pi pi-fw pi-check',
                                            routerLink: ['/billing-finance/control/approval-actions']
                                        },
                                        {
                                            label: 'Finance Exceptions',
                                            icon: 'pi pi-fw pi-exclamation-triangle',
                                            routerLink: ['/billing-finance/control/exceptions']
                                        },
                                        {
                                            label: 'Documents on finance records',
                                            icon: 'pi pi-fw pi-folder',
                                            routerLink: ['/billing-finance/invoices'],
                                            requiredPermission: 'document.document.view',
                                            tooltip: 'Open an invoice, receipt, note, receivable, or bank statement and use its Documents section.'
                                        },
                                        {
                                            label: 'Finance Handoffs',
                                            icon: 'pi pi-fw pi-directions-alt',
                                            routerLink: ['/billing-finance/control/handoffs']
                                        }
                                    ]
                                },
                                {
                                    label: 'Reports',
                                    icon: 'pi pi-fw pi-chart-line',
                                    items: [
                                        {
                                            label: 'Billing Summary',
                                            icon: 'pi pi-fw pi-chart-bar',
                                            routerLink: ['/billing-finance/reports/billing-summary']
                                        },
                                        {
                                            label: 'Invoice Register',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/reports/invoice-register']
                                        },
                                        {
                                            label: 'Receivables Ageing',
                                            icon: 'pi pi-fw pi-chart-bar',
                                            routerLink: ['/billing-finance/reports/receivables-ageing']
                                        },
                                        {
                                            label: 'Collection Summary',
                                            icon: 'pi pi-fw pi-chart-line',
                                            routerLink: ['/billing-finance/reports/collection-summary']
                                        },
                                        {
                                            label: 'Deposit Register',
                                            icon: 'pi pi-fw pi-list',
                                            routerLink: ['/billing-finance/reports/deposit-register']
                                        },
                                        {
                                            label: 'Tax Summary',
                                            icon: 'pi pi-fw pi-percentage',
                                            routerLink: ['/billing-finance/reports/tax-summary']
                                        },
                                        {
                                            label: 'Journal Register',
                                            icon: 'pi pi-fw pi-book',
                                            routerLink: ['/billing-finance/reports/journal-register']
                                        },
                                        {
                                            label: 'Reconciliation Report',
                                            icon: 'pi pi-fw pi-sync',
                                            routerLink: ['/billing-finance/reports/reconciliation']
                                        }
                                    ]
                                },
                                {
                                    label: 'Configuration',
                                    icon: 'pi pi-fw pi-cog',
                                    items: [
                                        {
                                            label: 'Billing Setup',
                                            icon: 'pi pi-fw pi-cog',
                                            routerLink: ['/billing-finance/configuration/billing']
                                        },
                                        {
                                            label: 'Billing Calendars',
                                            icon: 'pi pi-fw pi-calendar',
                                            routerLink: ['/billing-finance/configuration/calendars']
                                        },
                                        {
                                            label: 'Billing Run Statuses',
                                            icon: 'pi pi-fw pi-tags',
                                            routerLink: ['/billing-finance/configuration/billing-run-statuses']
                                        },
                                        {
                                            label: 'Invoice Statuses',
                                            icon: 'pi pi-fw pi-tags',
                                            routerLink: ['/billing-finance/configuration/invoice-statuses']
                                        },
                                        {
                                            label: 'Receipt Statuses',
                                            icon: 'pi pi-fw pi-tags',
                                            routerLink: ['/billing-finance/configuration/receipt-statuses']
                                        },
                                        {
                                            label: 'Payment Terms',
                                            icon: 'pi pi-fw pi-calendar-clock',
                                            routerLink: ['/billing-finance/configuration/payment-terms']
                                        },
                                        {
                                            label: 'Finance Account Mapping',
                                            icon: 'pi pi-fw pi-sitemap',
                                            routerLink: ['/billing-finance/configuration/account-mapping']
                                        },
                                        {
                                            label: 'Tax Mapping',
                                            icon: 'pi pi-fw pi-percentage',
                                            routerLink: ['/billing-finance/configuration/tax-mapping']
                                        },
                                        {
                                            label: 'Numbering Rules',
                                            icon: 'pi pi-fw pi-sort-numeric-up',
                                            routerLink: ['/billing-finance/configuration/numbering']
                                        },
                                        {
                                            label: 'Approval Rules',
                                            icon: 'pi pi-fw pi-check-circle',
                                            routerLink: ['/billing-finance/configuration/approval-rules']
                                        },
                                        {
                                            label: 'Integration Setup',
                                            icon: 'pi pi-fw pi-link',
                                            routerLink: ['/billing-finance/configuration/integrations']
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Maintenance & Insurance',
                            icon: 'pi pi-fw pi-wrench',
                            items: [
                                { label: 'Dashboard', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/maintenance-insurance/dashboard'], requiredPermission: 'maintenance.maintenancedashboard.view' },
                                {
                                    label: 'Maintenance',
                                    icon: 'pi pi-fw pi-wrench',
                                    items: [
                                        { label: 'Requests', icon: 'pi pi-inbox', routerLink: ['/maintenance-insurance/maintenance/requests'] },
                                        { label: 'Work Orders', icon: 'pi pi-clipboard', routerLink: ['/maintenance-insurance/maintenance/work-orders'] },
                                        { label: 'Schedules', icon: 'pi pi-calendar', routerLink: ['/maintenance-insurance/maintenance/schedules'] },
                                        { label: 'Maintenance Plans', icon: 'pi pi-map', routerLink: ['/maintenance-insurance/maintenance/plans'] },
                                        { label: 'Asset Plans', icon: 'pi pi-box', routerLink: ['/maintenance-insurance/maintenance/asset-plans'] },
                                        { label: 'Service Agreements', icon: 'pi pi-file', routerLink: ['/maintenance-insurance/maintenance/service-agreements'] },
                                        { label: 'Agreement Coverage', icon: 'pi pi-shield', routerLink: ['/maintenance-insurance/maintenance/service-agreements/coverage'] },
                                        { label: 'Downtime & History', icon: 'pi pi-history', routerLink: ['/maintenance-insurance/maintenance/history'] },
                                        { label: 'Maintenance Exceptions', icon: 'pi pi-exclamation-triangle', routerLink: ['/maintenance-insurance/maintenance/exceptions'] },
                                        { label: 'Maintenance Types', icon: 'pi pi-tags', routerLink: ['/maintenance-insurance/maintenance/configuration/types'] }
                                    ]
                                },
                                {
                                    label: 'Insurance',
                                    icon: 'pi pi-fw pi-shield',
                                    items: [
                                        { label: 'Policies', icon: 'pi pi-file', routerLink: ['/maintenance-insurance/insurance/policies'] },
                                        { label: 'Asset Coverage', icon: 'pi pi-box', routerLink: ['/maintenance-insurance/insurance/policies/assets'] },
                                        { label: 'Policy Endorsements', icon: 'pi pi-pencil', routerLink: ['/maintenance-insurance/insurance/policies/endorsements'] },
                                        { label: 'Renewals', icon: 'pi pi-refresh', routerLink: ['/maintenance-insurance/insurance/renewals'] },
                                        { label: 'Incidents', icon: 'pi pi-exclamation-circle', routerLink: ['/maintenance-insurance/insurance/incidents'] },
                                        { label: 'Claims', icon: 'pi pi-briefcase', routerLink: ['/maintenance-insurance/insurance/claims'] },
                                        { label: 'Claim Assessments', icon: 'pi pi-search', routerLink: ['/maintenance-insurance/insurance/claims/assessments'] },
                                        { label: 'Settlements', icon: 'pi pi-check-square', routerLink: ['/maintenance-insurance/insurance/settlements'] },
                                        { label: 'Recoveries', icon: 'pi pi-replay', routerLink: ['/maintenance-insurance/insurance/recoveries'] },
                                        { label: 'Coverage Types', icon: 'pi pi-tags', routerLink: ['/maintenance-insurance/insurance/configuration/coverage-types'] },
                                        { label: 'Policy Statuses', icon: 'pi pi-list', routerLink: ['/maintenance-insurance/insurance/configuration/policy-statuses'] },
                                        { label: 'Claim Statuses', icon: 'pi pi-list', routerLink: ['/maintenance-insurance/insurance/configuration/claim-statuses'] }
                                    ]
                                },
                                { label: 'Exceptions', icon: 'pi pi-exclamation-triangle', routerLink: ['/maintenance-insurance/exceptions'] },
                                { label: 'Handoffs', icon: 'pi pi-directions-alt', routerLink: ['/maintenance-insurance/handoffs'] }
                            ]
                        },
                        {
                            label: 'End-of-Lease & Disposal',
                            icon: 'pi pi-fw pi-sign-out',
                            items: [
                                { label: 'Dashboard', icon: 'pi pi-chart-bar', routerLink: ['/eol-disposal/dashboard'] },
                                {
                                    label: 'End-of-Lease Cases',
                                    icon: 'pi pi-briefcase',
                                    items: [
                                        { label: 'Case Worklist', icon: 'pi pi-list', routerLink: ['/eol-disposal/cases'] },
                                        { label: 'Upcoming Expiries', icon: 'pi pi-calendar-times', routerLink: ['/eol-disposal/upcoming'] },
                                        { label: 'Notices', icon: 'pi pi-envelope', routerLink: ['/eol-disposal/notices'] },
                                        { label: 'End-of-Lease Options', icon: 'pi pi-directions', routerLink: ['/eol-disposal/options'] }
                                    ]
                                },
                                {
                                    label: 'Returns',
                                    icon: 'pi pi-reply',
                                    items: [
                                        { label: 'Return Schedule', icon: 'pi pi-calendar', routerLink: ['/eol-disposal/returns/schedule'] },
                                        { label: 'Asset Returns', icon: 'pi pi-undo', routerLink: ['/eol-disposal/returns'] },
                                        { label: 'Return Checklists', icon: 'pi pi-list-check', routerLink: ['/eol-disposal/returns/checklists'] },
                                        { label: 'Supplier Returns', icon: 'pi pi-truck', routerLink: ['/eol-disposal/returns/supplier'] },
                                        { label: 'Return Assessments', icon: 'pi pi-search', routerLink: ['/eol-disposal/assessments'] },
                                        { label: 'Assessment Damages', icon: 'pi pi-exclamation-circle', routerLink: ['/eol-disposal/assessments/damages'] },
                                        { label: 'Excess Usage', icon: 'pi pi-chart-line', routerLink: ['/eol-disposal/assessments/excess-usage'] }
                                    ]
                                },
                                {
                                    label: 'Settlements',
                                    icon: 'pi pi-wallet',
                                    items: [
                                        { label: 'Settlement Worklist', icon: 'pi pi-list', routerLink: ['/eol-disposal/settlements'] },
                                        { label: 'Settlement Lines', icon: 'pi pi-list-check', routerLink: ['/eol-disposal/settlements/lines'] },
                                        { label: 'Acknowledgements', icon: 'pi pi-check-circle', routerLink: ['/eol-disposal/settlements/acknowledgements'] },
                                        { label: 'Purchase Options', icon: 'pi pi-shopping-cart', routerLink: ['/eol-disposal/purchase-options'] }
                                    ]
                                },
                                {
                                    label: 'Disposition',
                                    icon: 'pi pi-share-alt',
                                    items: [
                                        { label: 'Disposition Decisions', icon: 'pi pi-directions', routerLink: ['/eol-disposal/disposition/decisions'] },
                                        { label: 'Disposal Cases', icon: 'pi pi-briefcase', routerLink: ['/eol-disposal/disposition/cases'] },
                                        { label: 'Valuation References', icon: 'pi pi-chart-line', routerLink: ['/eol-disposal/disposition/valuations'] },
                                        { label: 'Offers', icon: 'pi pi-tag', routerLink: ['/eol-disposal/disposition/market/offers'] },
                                        { label: 'Bids', icon: 'pi pi-money-bill', routerLink: ['/eol-disposal/disposition/market/bids'] },
                                        { label: 'Auctions', icon: 'pi pi-megaphone', routerLink: ['/eol-disposal/disposition/market/auctions'] },
                                        { label: 'Awards', icon: 'pi pi-trophy', routerLink: ['/eol-disposal/disposition/market/awards'] },
                                        { label: 'Asset Sales', icon: 'pi pi-shopping-bag', routerLink: ['/eol-disposal/disposition/sales'] },
                                        { label: 'Asset Scrap', icon: 'pi pi-trash', routerLink: ['/eol-disposal/disposition/scrap'] },
                                        { label: 'Asset Write-Offs', icon: 'pi pi-times-circle', routerLink: ['/eol-disposal/disposition/write-offs'] },
                                        { label: 'Refurbishment Handoffs', icon: 'pi pi-sync', routerLink: ['/eol-disposal/disposition/refurbishment-handoffs'] }
                                    ]
                                },
                                {
                                    label: 'Configuration',
                                    icon: 'pi pi-cog',
                                    items: [
                                        { label: 'End-of-Lease Statuses', icon: 'pi pi-list', routerLink: ['/eol-disposal/configuration/statuses'] },
                                        { label: 'End-of-Lease Reasons', icon: 'pi pi-question-circle', routerLink: ['/eol-disposal/configuration/reasons'] },
                                        { label: 'Disposition Methods', icon: 'pi pi-tags', routerLink: ['/eol-disposal/configuration/disposition-methods'] },
                                        { label: 'Settlement Charge Types', icon: 'pi pi-wallet', routerLink: ['/eol-disposal/configuration/settlement-charge-types'] }
                                    ]
                                },
                                { label: 'Exceptions', icon: 'pi pi-exclamation-triangle', routerLink: ['/eol-disposal/exceptions'] },
                                {
                                    label: 'Documents on cases',
                                    icon: 'pi pi-folder',
                                    routerLink: ['/eol-disposal/cases'],
                                    requiredPermission: 'document.document.view',
                                    tooltip: 'Open an end-of-lease case, settlement, or disposal case and use its Documents section.'
                                },
                                { label: 'Handoffs', icon: 'pi pi-directions-alt', routerLink: ['/eol-disposal/handoffs'] }
                            ]
                        },
                        {
                            label: 'Operations',
                            icon: 'pi pi-fw pi-cog',
                            items: []
                        },
                        {
                            label: 'Support Tickets',
                            icon: 'pi pi-fw pi-headphones',
                            items: [
                                { label: 'Tickets', icon: 'pi pi-fw pi-inbox', routerLink: ['/business/support/tickets'], requiredPermission: 'support.supportticket.view' },
                                { label: 'Create Ticket', icon: 'pi pi-fw pi-plus', routerLink: ['/business/support/tickets/create'], requiredPermission: 'support.supportticket.create' },
                                { label: 'Support Contacts', icon: 'pi pi-fw pi-users', routerLink: ['/business/support/contacts'], requiredPermission: 'party.partytenantcontact.view' },
                                {
                                    label: 'Documentation',
                                    icon: 'pi pi-server',
                                    items: [
                                        {
                                            label: 'Help & Documentation',
                                            icon: 'pi pi-fw pi-home',
                                            routerLink: ['/dashboard/CRMHelpDoc/'],
                                            tooltip: 'Open Leasora module help documentation'
                                        }
                                    ]
                                },
                            ]

                        },
                        
{
    label: 'Reports',
    icon: 'pi pi-chart-bar',
    items: [
        {
            label: 'Asset Management',
            icon: 'pi pi-box',
            items: [
                {
                    label: 'Asset Portfolio Dashboard',
                    icon: 'pi pi-chart-pie',
                    routerLink: ['/reports/assets/overview'],
                    requiredPermission: 'asset.asset.view'
                },
                {
                    label: 'Asset Status & Allocation',
                    icon: 'pi pi-list',
                    routerLink: ['/reports/assets/status-allocation'],
                    requiredPermission: 'asset.asset.view'
                },
                {
                    label: 'Asset Utilization & Idle Aging',
                    icon: 'pi pi-chart-line',
                    routerLink: ['/reports/assets/utilization'],
                    requiredPermission: 'asset.asset.view'
                },
                {
                    label: 'Asset Revenue & Profitability',
                    icon: 'pi pi-wallet',
                    routerLink: ['/reports/assets/profitability'],
                    requiredPermission: 'asset.asset.view'
                },
                {
                    label: 'Asset Lease Expiry & Risk',
                    icon: 'pi pi-calendar-times',
                    routerLink: ['/reports/assets/expiry-risk'],
                    requiredPermission: 'asset.asset.view'
                }
            ]
        }
    ]
},
{
    label: 'Business Intelligence',
    icon: 'pi pi-chart-pie',
    routerLink: ['/business/business-intelligence/dashboard'],
    requiredPermission: 'businessintelligence.dashboard.view'
}


                    ]
                }
            ];
        } else {
            this.model = [
                {
                    label: 'Dashboards',
                    icon: 'pi pi-server',
                    items: [
                        {
                            label: 'My Task',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/admin/'],
                            tooltip: 'See your fleet/ actions and costs here'
                        },
                        {
                            label: 'Approvals',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/admin/'],
                            tooltip: 'See your fleet/ actions and costs here'
                        },
                        {
                            label: 'tenants',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/tenants/'],
                            tooltip: 'See your fleet/ actions and costs here'
                        },
                        {
                            label: 'Subscription Plans',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard/subscriptionPlans/'],
                            tooltip: 'See your fleet/ actions and costs here'
                        },
                        {
                            label: 'Customers',
                            icon: 'pi pi-fw pi-address-book',
                            routerLink: ['/dashboard/customers/list/'],
                            tooltip: ''
                        }
                    ]
                },
                {
                    label: 'People & Access',
                    icon: 'pi pi-fw pi-user',
                    items: [
                        {
                            label: 'My Access',
                            icon: 'pi pi-fw pi-shield',
                            routerLink: ['/dashboard/my-access'],
                            alwaysVisible: true,
                            tooltip: 'View your roles, permissions, access scopes and delegations'
                        }
                    ]
                }
            ];
        }

        if (!isCustomerPortalUser) {
            this.addDocumentConfigurationMenuForNonTenantAccounts();
        }

        //this.flattenLeaseContractMenu();
        this.sourceModel = this.loggedInUserService.loggedInUser?.AccountType === 'Tenant'
            ? this.consolidateSettingsNavigation(this.model)
            : this.model;
        this.model = [];

        this.permissionSubscription = combineLatest([
            this.permissionService.permissions$,
            this.permissionService.permissionsLoaded$
        ]).subscribe(([, permissionsLoaded]) => {
            if (!permissionsLoaded) {
                return;
            }

            this.model = this.menuPermissionService.filterMenu(this.sourceModel);
            this.configureRouteMatching();
        });

        this.permissionService.ensurePermissionsLoaded().subscribe();
    }

    ngOnDestroy(): void {
        this.permissionSubscription?.unsubscribe();
    }

    /**
     * The legacy AccountType chooses the broad navigation model, but it is not
     * the authorization source. Users with document permissions must still be
     * able to reach the document configuration menu when they receive the
     * Platform or fallback model.
     */
    private addDocumentConfigurationMenuForNonTenantAccounts(): void {
        if (this.loggedInUserService.loggedInUser?.AccountType === 'Tenant') {
            return;
        }

        this.model.push({
            label: 'Configurations and masters',
            icon: 'pi pi-fw pi-user',
            items: [
                {
                    label: 'Documents',
                    icon: 'pi pi-fw pi-folder',
                    items: [
                        { label: 'Documents', icon: 'pi pi-fw pi-file', routerLink: ['/dashboard/documents'], tooltip: 'Manage tenant documents' },
                        { label: 'Document Types', icon: 'pi pi-fw pi-tags', routerLink: ['/dashboard/document-types'], tooltip: 'Manage document classifications' },
                        { label: 'Document Requirements', icon: 'pi pi-fw pi-tags', routerLink: ['/dashboard/document-requirements'], tooltip: 'Manage document requirements' },
                        { label: 'Document Templates', icon: 'pi pi-fw pi-file-word', routerLink: ['/dashboard/document-templates'], requiredPermission: 'document.document.view', tooltip: 'Manage versioned DOCX templates' },
                        { label: 'Digital Signing Profiles', icon: 'pi pi-fw pi-verified', routerLink: ['/dashboard/digital-signing-profiles'], requiredPermission: 'documents.signingprofile.view', tooltip: 'Manage document signing certificates' },
                        { label: 'Retention Policies', icon: 'pi pi-fw pi-calendar-clock', routerLink: ['/dashboard/document-retention-policies'], tooltip: 'Manage document retention policies' },
                        { label: 'Legal Holds', icon: 'pi pi-fw pi-lock', routerLink: ['/dashboard/document-legal-holds'], tooltip: 'Manage document legal holds' },
                        { label: 'Versions', icon: 'pi pi-fw pi-history', routerLink: ['/dashboard/document-versions'], tooltip: 'Review document versions' },
                        { label: 'Upload Sessions', icon: 'pi pi-fw pi-upload', routerLink: ['/dashboard/upload-sessions'], tooltip: 'Review document upload sessions' },
                        { label: 'Access Logs', icon: 'pi pi-fw pi-eye', routerLink: ['/dashboard/document-access-logs'], tooltip: 'Review document access activity' },
                        { label: 'Audit Events', icon: 'pi pi-fw pi-list', routerLink: ['/dashboard/document-audit-events'], tooltip: 'Review document audit events' }
                    ]
                }
            ]
        });
    }

    /** Keep configuration screens in the contextual workspace rather than duplicating them in the app menu. */
    private consolidateSettingsNavigation(items: AppMenuItem[]): AppMenuItem[] {
        const settingsRoutes = new Set(SETTINGS_WORKSPACE_ROUTES.map(route => this.normalizeMenuRoute(route)));
        const configurationContainers = new Set(['Configurations and masters', 'Configuration', 'Settings']);

        const visit = (entries: AppMenuItem[]): AppMenuItem[] => entries
            .filter(entry => !configurationContainers.has(entry.label || ''))
            .filter(entry => !settingsRoutes.has(this.normalizeMenuRoute(entry.routerLink)))
            .map(entry => ({
                ...entry,
                ...(entry.items ? { items: visit(entry.items) } : {})
            }))
            .filter(entry => !entry.items || entry.items.length > 0);

        return [
            ...visit(items),
            {
                label: 'Settings',
                icon: 'pi pi-fw pi-sliders-h',
                routerLink: ['/settings'],
                settingsWorkspace: true,
                tooltip: 'Configure LeaseHive'
            }
        ];
    }

    private openHangfireDashboard(): void {
        const token = localStorage.getItem('jwt');
        if (token) {
            window.open(`${environment.vlootApiUrl}/hangfire?access_token=${encodeURIComponent(token)}`, '_blank', 'noopener');
        }
    }

    private normalizeMenuRoute(routerLink: string | string[] | undefined): string {
        const route = Array.isArray(routerLink) ? routerLink.join('/') : routerLink;
        return `/${String(route || '').replace(/^\/+|\/+$/g, '').toLowerCase()}`;
    }

    private configureRouteMatching(): void {
        const menuRoutes = [...new Set(this.collectMenuRoutes(this.model))];
        this.attachMenuRoutes(this.model, menuRoutes);
    }

    private collectMenuRoutes(items: any[]): string[] {
        return items.flatMap((item) => [
            ...this.getMenuRoute(item),
            ...this.collectMenuRoutes(item.items || [])
        ]);
    }

    private attachMenuRoutes(items: any[], menuRoutes: string[]): void {
        for (const item of items) {
            if (item.routerLink) {
                item.menuRoutes = menuRoutes;
            }

            if (item.items) {
                this.attachMenuRoutes(item.items, menuRoutes);
            }
        }
    }

    private getMenuRoute(item: any): string[] {
        const route = Array.isArray(item.routerLink)
            ? item.routerLink
                .filter((segment: unknown): segment is string => typeof segment === 'string')
                .join('/')
            : item.routerLink;
        if (typeof route !== 'string' || !route.trim()) {
            return [];
        }

        const normalizedRoute = `/${route.replace(/^\/+|\/+$/g, '')}`;
        return normalizedRoute === '/' ? [] : [normalizedRoute];
    }

    private flattenLeaseContractMenu(): void {
        const leaseContracts = this.findMenuItem(this.model, 'Lease Contracts');
        if (!leaseContracts?.items?.length) {
            return;
        }

        const sectionLabels: Record<string, string> = {
            'By Status': 'Contract work',
            'Contract Details': 'Define contract',
            'Documents & Signing': 'Documents & signing',
            'Activation & Checklist': 'Activate',
            'Manage Contracts': 'Manage contract',
            'Renewals & Expiry': 'Renew or exit',
            'End a Contract': 'Close contract',
            'Activity & Audit': 'Activity & audit',
            Settings: 'Configuration'
        };

        const startItems = leaseContracts.items.filter((item: any) => !item.items);
        const groupedItems = leaseContracts.items.filter((item: any) => item.items);
        const toLink = (item: any) => ({ ...item, class: 'lease-contract-menu-link' });

        leaseContracts.class = 'lease-contract-menu-module';
        leaseContracts.items = [{ label: 'Start', section: true }, ...startItems.map(toLink), ...groupedItems.flatMap((group: any) => [{ label: sectionLabels[group.label] || group.label, section: true }, ...group.items.map(toLink)])];
    }

    private findMenuItem(items: any[], label: string): any | undefined {
        for (const item of items) {
            if (item.label === label) {
                return item;
            }

            const match = item.items ? this.findMenuItem(item.items, label) : undefined;
            if (match) {
                return match;
            }
        }

        return undefined;
    }
}
