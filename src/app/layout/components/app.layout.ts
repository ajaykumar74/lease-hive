import { Component, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { AppSidebar } from './app.sidebar';
import { LayoutService } from '@/layout/service/layout.service';
import { AppConfigurator } from './app.configurator';
import { AppProfileSidebar } from './app.profilesidebar';
import { AssetProfileSidebar } from './asset-profile-sidebar';
import { PartyProfileSidebar } from './party-profile-sidebar';
import { SettingsWorkspaceSidebar } from './settings-workspace-sidebar';
import { isSettingsWorkspaceRoute } from './settings-workspace.config';
import { AuditReportingWorkspaceSidebar } from './audit-reporting-workspace-sidebar';
import { isAuditReportingWorkspaceRoute } from './audit-reporting-workspace.config';
import { AuditReportingWorkspaceService } from '../service/audit-reporting-workspace.service';
import { BusinessIntelligenceSidebar } from './business-intelligence-sidebar';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [
        CommonModule,
        AppTopbar,
        AppSidebar,
        RouterModule,
        AppConfigurator,
        AppProfileSidebar,
        AssetProfileSidebar,
        PartyProfileSidebar,
        SettingsWorkspaceSidebar,
        AuditReportingWorkspaceSidebar,
        BusinessIntelligenceSidebar,
    ],
    template: `<div class="layout-container" [ngClass]="containerClass">
        <div *ngIf="!isAssetProfile && !isPartyProfile && !isSettingsWorkspace && !isAuditReportingWorkspace && !isBusinessIntelligence" app-sidebar></div>
        <app-asset-profile-sidebar *ngIf="isAssetProfile"></app-asset-profile-sidebar>
        <app-party-profile-sidebar *ngIf="isPartyProfile"></app-party-profile-sidebar>
        <app-settings-workspace-sidebar *ngIf="isSettingsWorkspace"></app-settings-workspace-sidebar>
        <app-audit-reporting-workspace-sidebar *ngIf="isAuditReportingWorkspace"></app-audit-reporting-workspace-sidebar>
        <app-business-intelligence-sidebar *ngIf="isBusinessIntelligence"></app-business-intelligence-sidebar>
        <div class="layout-content-wrapper">
            <div app-topbar></div>
            <div class="layout-content">
                <router-outlet></router-outlet>
            </div>
        </div>
        <div app-profilesidebar></div>
        <app-configurator></app-configurator>
        <div class="layout-mask animate-fadein"></div>
    </div> `,
})
export class AppLayout {
    overlayMenuOpenSubscription: Subscription;

    menuOutsideClickListener: any;

    menuScrollListener: any;

    @ViewChild(AppSidebar) appSidebar!: AppSidebar;

    @ViewChild(AppTopbar) appTopBar!: AppTopbar;

    constructor(
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router,
        private readonly auditReportingWorkspace: AuditReportingWorkspaceService
    ) {
        this.overlayMenuOpenSubscription = this.layoutService.overlayOpen$.subscribe(() => {
            if (!this.menuOutsideClickListener) {
                this.menuOutsideClickListener = this.renderer.listen('document', 'click', (event) => {
                    if (this.isOutsideClicked(event)) {
                        this.hideMenu();
                    }
                });
            }
            if ((this.layoutService.isHorizontal() || this.layoutService.isSlim() || this.layoutService.isSlimPlus()) && !this.menuScrollListener) {
                const menuContainer = document.querySelector('.layout-sidebar .layout-menu-container');
                if (menuContainer) this.menuScrollListener = this.renderer.listen(menuContainer, 'scroll', (event) => {
                    if (this.layoutService.isDesktop()) {
                        this.hideMenu();
                    }
                });
            }
            if (this.layoutService.layoutState().staticMenuMobileActive) {
                this.blockBodyScroll();
            }
        });

        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.hideMenu();
        });
    }

    isOutsideClicked(event: any) {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarButtonEl = document.querySelector('.topbar-menubutton');

        return !(sidebarEl?.isSameNode(event.target) || sidebarEl?.contains(event.target) || topbarButtonEl?.isSameNode(event.target) || topbarButtonEl?.contains(event.target));
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({
            ...prev,
            overlayMenuActive: false,
            staticMenuMobileActive: false,
            menuHoverActive: false
        }));
        this.layoutService.reset();
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }

        if (this.menuScrollListener) {
            this.menuScrollListener();
            this.menuScrollListener = null;
        }

        this.unblockBodyScroll();
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(
                new RegExp(
                    '(^|\\b)' +
                        'blocked-scroll'.split(' ').join('|') +
                        '(\\b|$)',
                    'gi',
                ),
                ' ',
            );
        }
    }

    get containerClass() {
        const layoutConfig = this.layoutService.layoutConfig();
        const layoutState = this.layoutService.layoutState();

        return {
            'layout-light': !layoutConfig.darkTheme,
            'layout-dark': layoutConfig.darkTheme,
            'layout-colorscheme-menu': layoutConfig.menuTheme === 'colorScheme',
            'layout-primarycolor-menu':
                layoutConfig.menuTheme === 'primaryColor',
            'layout-transparent-menu': layoutConfig.menuTheme === 'transparent',
            'layout-overlay': layoutConfig.menuMode === 'overlay',
            'layout-static': layoutConfig.menuMode === 'static',
            'layout-slim': layoutConfig.menuMode === 'slim',
            'layout-slim-plus': layoutConfig.menuMode === 'slim-plus',
            'layout-horizontal': layoutConfig.menuMode === 'horizontal',
            'layout-reveal': layoutConfig.menuMode === 'reveal',
            'layout-drawer': layoutConfig.menuMode === 'drawer',
            'layout-static-inactive':
                layoutState.staticMenuDesktopInactive &&
                layoutConfig.menuMode === 'static',
            'layout-overlay-active': layoutState.overlayMenuActive,
            'layout-mobile-active': layoutState.staticMenuMobileActive,
            'layout-sidebar-active': layoutState.sidebarActive,
            'layout-sidebar-anchored': layoutState.anchored,
            'asset-profile-layout': this.isAssetProfile,
            'party-profile-layout': this.isPartyProfile,
            'settings-workspace-layout': this.isSettingsWorkspace,
            'audit-reporting-workspace-layout': this.isAuditReportingWorkspace,
            'business-intelligence-layout': this.isBusinessIntelligence,
        };
    }

    get isAssetProfile(): boolean {
        return /^\/business\/assets\/profile\/\d+(?:\/|$)/.test(this.router.url);
    }

    get isPartyProfile(): boolean {
        return /^\/business\/parties\/profile\/\d+(?:\/|$)/.test(this.router.url);
    }

    get isSettingsWorkspace(): boolean {
        return isSettingsWorkspaceRoute(this.router.url);
    }

    get isAuditReportingWorkspace(): boolean {
        return this.auditReportingWorkspace.active() || isAuditReportingWorkspaceRoute(this.router.url);
    }

    get isBusinessIntelligence(): boolean {
        return /^\/business\/business-intelligence(?:\/|$)/.test(this.router.url);
    }

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }
}
