import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, RouterStateSnapshot } from '@angular/router';
import { LoggedInUserService } from '@/shared/LoggedInUserService';

@Injectable({ providedIn: 'root' })
export class ServiceProviderPortalGuard implements CanActivate, CanActivateChild {
    constructor(private readonly users: LoggedInUserService, private readonly router: Router) {}

    canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): boolean {
        if (this.users.isServiceProviderPortalUser) return true;
        this.router.navigate(['/dashboard/mydashboard']);
        return false;
    }

    canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        return this.canActivate(route, state);
    }
}

@Injectable({ providedIn: 'root' })
export class ServiceProviderPortalAdministratorGuard implements CanActivate {
    constructor(private readonly users: LoggedInUserService, private readonly router: Router) {}

    canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): boolean {
        if (this.users.isServiceProviderPortalAdmin) return true;
        this.router.navigate(['/service-provider/dashboard']);
        return false;
    }
}
