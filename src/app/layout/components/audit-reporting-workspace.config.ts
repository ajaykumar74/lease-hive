export interface AuditReportingWorkspaceItem {
    label: string;
    icon: string;
    route: string;
    tooltip?: string;
}

/**
 * Audit & Reporting has its own contextual sidebar. The definitions preserve
 * the established Audit & Reporting menu labels and feature destinations.
 */
export const AUDIT_REPORTING_WORKSPACE_ITEMS: AuditReportingWorkspaceItem[] = [
    { label: 'Audit log', icon: 'pi pi-fw pi-home', route: '/dashboard/auditLogs/list/', tooltip: 'See your app audit trail here' },
    { label: 'Login history', icon: 'pi pi-fw pi-home', route: '/dashboard/admin/', tooltip: 'See your fleet/ actions and costs here' },
    { label: 'Email Job Queues', icon: 'pi pi-fw pi-inbox', route: '/dashboard/emailJobQueues/', tooltip: 'Manage email job queues' },
    { label: 'Document Audit', icon: 'pi pi-fw pi-home', route: '/dashboard/documentAuditEvents/list/', tooltip: 'See your document audit trail here' },
    { label: 'Master-data changes', icon: 'pi pi-fw pi-home', route: '/dashboard/admin/', tooltip: 'See your fleet/ actions and costs here' },
    { label: 'Approval history', icon: 'pi pi-fw pi-address-book', route: '/dashboard/customers/list/' },
    { label: 'Export centre', icon: 'pi pi-fw pi-address-book', route: '/dashboard/customers/list/' },
    { label: 'Operational reports', icon: 'pi pi-fw pi-address-book', route: '/dashboard/customers/list/' }
];

export const AUDIT_REPORTING_WORKSPACE_ROUTES = [...new Set(AUDIT_REPORTING_WORKSPACE_ITEMS.map(item => item.route))];

export function isAuditReportingWorkspaceRoute(url: string): boolean {
    const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
    return path === '/audit-and-reporting' || AUDIT_REPORTING_WORKSPACE_ROUTES.some(route => {
        const normalizedRoute = route.replace(/\/+$/, '');
        return path === normalizedRoute || path.startsWith(`${normalizedRoute}/`);
    });
}
