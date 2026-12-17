import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { BadgeModule } from 'primeng/badge';
import { LayoutService } from '@/layout/service/layout.service';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { AuditReportingWorkspaceService } from '../service/audit-reporting-workspace.service';

@Component({
    selector: '[app-profilesidebar]',
    imports: [
        CommonModule,
        ButtonModule,
        DrawerModule,
        BadgeModule,
    ],
    templateUrl: 'app.profilesidebar.html',
})
export class AppProfileSidebar implements OnInit {
    loggedInUserService = inject(LoggedInUserService);
    Username: string = "User";
    constructor(
        public layoutService: LayoutService,
        private router: Router,
        private readonly auditReportingWorkspace: AuditReportingWorkspaceService,
    ) {

        this.subscription = this.loggedInUserService.loggedInUserEvent$.subscribe(data => {
            if (data == null) {
                this.Username = "User";
            }
            else {
                this.Username = `${data.Username} (${data.Role})`;
            }
        });



    }

    visible = computed(
        () => this.layoutService.layoutState().profileSidebarVisible,
    );
    subscription: Subscription;
    ngOnInit() {
    }
    onDrawerHide() {
        this.layoutService.layoutState.update((state) => ({
            ...state,
            profileSidebarVisible: false,
        }));
    }

    onProfileClick() {
        this.onDrawerHide();
        const user = this.loggedInUserService.loggedInUser;

        if (this.loggedInUserService.isPlatformAdmin || user?.AccountType === 'Platform') {
            this.router.navigateByUrl('/dashboard/platform-admin');
            return;
        }

        if (user?.AccountType === 'BrandPartner' && user.BrandPartner?.Id) {
            this.router.navigate(['dashboard/brandPartners/view/' + user.BrandPartner.Id]);
            return;
        }

        if (user?.Customer?.Id) {
            this.router.navigate(['dashboard/customers/view/' + user.Customer.Id]);
        }

    }

    onLogoutClick() {
        this.loggedInUserService.logout();
        this.onDrawerHide();
        this.router.navigate(['/auth/login']);
    }

    onSettingsClick() {
        this.onDrawerHide();
        this.router.navigate(['/settings']);

    }

    onAuditAndReportingClick() {
        this.onDrawerHide();
        this.auditReportingWorkspace.enter();
        this.router.navigate(['/audit-and-reporting']);
    }

    get canViewPlanAndSubscription(): boolean {
        return this.loggedInUserService.isTenantAdministrator;
    }

    onPlanAndSubscriptionClick() {
        this.onDrawerHide();
        this.router.navigate(['/dashboard/plan-and-subscription']);
    }

    onSupportClick() {
        this.onDrawerHide();

        this.router.navigate(['/business/support/tickets']);

    }

}
