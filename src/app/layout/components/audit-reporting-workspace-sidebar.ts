import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { MenuPermissionService } from '@/shared/security/menu-permission.service';
import { PermissionService } from '@/shared/security/permission.service';
import { AUDIT_REPORTING_WORKSPACE_ITEMS, AuditReportingWorkspaceItem } from './audit-reporting-workspace.config';
import { AuditReportingWorkspaceService } from '../service/audit-reporting-workspace.service';

@Component({
    selector: 'app-audit-reporting-workspace-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
        <aside class="layout-sidebar audit-reporting-sidebar">
            <div class="audit-reporting-sidebar__brand">
                <a routerLink="/dashboard/mydashboard" class="app-logo">
                    <img src="demo/images/fleetpro-icon.png" alt="LeaseHive" class="audit-reporting-sidebar__logo" />
                </a>
            </div>
            <div class="layout-menu-container audit-reporting-sidebar__menu">
                <a class="audit-reporting-sidebar__back" routerLink="/dashboard/mydashboard" (click)="backToMainView()">
                    <i class="pi pi-arrow-left"></i><span>Back to Main View</span>
                </a>
                <header class="audit-reporting-sidebar__header">
                    <div class="audit-reporting-sidebar__eyebrow">Administration</div>
                    <h2>Audit &amp; Reporting</h2>
                </header>
                <nav aria-label="Audit and reporting navigation">
                    <a *ngFor="let item of visibleItems"
                        [routerLink]="item.route"
                        routerLinkActive="active"
                        class="audit-reporting-sidebar__item">
                        <i [class]="item.icon"></i><span>{{ item.label }}</span>
                    </a>
                </nav>
            </div>
        </aside>
    `,
    styles: [`
        .audit-reporting-sidebar { display:flex; flex-direction:column; }
        .audit-reporting-sidebar__brand { padding:.85rem 1rem .65rem; border-bottom:1px solid var(--surface-border); }
        .audit-reporting-sidebar__logo { width:7.25rem; height:2.25rem; object-fit:contain; }
        .audit-reporting-sidebar__menu { padding:.75rem; overflow-y:auto; }
        .audit-reporting-sidebar__back,.audit-reporting-sidebar__item { display:flex; align-items:center; gap:.7rem; border-radius:.5rem; color:var(--text-color); text-decoration:none; font-size:.86rem; }
        .audit-reporting-sidebar__back { padding:.72rem; margin-bottom:.9rem; background:var(--surface-100); font-weight:600; }
        .audit-reporting-sidebar__header { padding:0 .72rem .8rem; border-bottom:1px solid var(--surface-border); margin-bottom:.55rem; }
        .audit-reporting-sidebar__header h2 { margin:.12rem 0 0; font-size:1.05rem; }
        .audit-reporting-sidebar__eyebrow { color:var(--text-color-secondary); font-size:.7rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
        .audit-reporting-sidebar__item { padding:.6rem .72rem; margin:.1rem 0; }.audit-reporting-sidebar__item:hover,.audit-reporting-sidebar__item.active { background:color-mix(in srgb,var(--primary-color) 12%,transparent); color:var(--primary-color); }
        .audit-reporting-sidebar__item i { width:1rem; text-align:center; }
    `]
})
export class AuditReportingWorkspaceSidebar implements OnInit, OnDestroy {
    readonly items = AUDIT_REPORTING_WORKSPACE_ITEMS;
    private readonly subscriptions = new Subscription();

    constructor(
        private readonly permissions: PermissionService,
        private readonly menuPermissions: MenuPermissionService,
        private readonly workspace: AuditReportingWorkspaceService
    ) {}

    ngOnInit(): void {
        this.subscriptions.add(this.permissions.permissions$.subscribe(() => {}));
    }

    ngOnDestroy(): void { this.subscriptions.unsubscribe(); }

    backToMainView(): void { this.workspace.exit(); }

    get visibleItems(): AuditReportingWorkspaceItem[] {
        return this.items.filter(item => {
            const permission = this.menuPermissions.getRequiredPermission(item.route);
            return !permission || this.permissions.hasPermission(permission);
        });
    }
}
