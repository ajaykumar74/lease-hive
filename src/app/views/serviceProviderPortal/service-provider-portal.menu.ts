import { AppMenuItem } from '@/shared/security/menu-permission.service';

export function buildServiceProviderPortalMenu(isAdmin: boolean): AppMenuItem[] {
    const items: AppMenuItem[] = [
        { label: 'Dashboard', icon: 'pi pi-home', routerLink: ['/service-provider/dashboard'], alwaysVisible: true },
        { label: 'Work Orders', icon: 'pi pi-wrench', routerLink: ['/service-provider/work-orders'], alwaysVisible: true },
        { label: 'Invoices', icon: 'pi pi-receipt', routerLink: ['/service-provider/invoices'], alwaysVisible: true }
    ];
    if (isAdmin) items.push({ label: 'Manage Users', icon: 'pi pi-users', routerLink: ['/service-provider/users'], alwaysVisible: true });
    return [{ label: 'Service Provider Portal', icon: 'pi pi-wrench', items, alwaysVisible: true }];
}
