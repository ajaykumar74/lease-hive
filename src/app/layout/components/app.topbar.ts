import { Component, ElementRef, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { LayoutService } from '@/layout/service/layout.service';
import { AppBreadcrumb } from './app.breadcrumb';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { CustomerPortalAssetUserContext, CustomerPortalUserContextService } from '@/views/customerPortal/customer-portal-user-context.service';
import { CustomerPortalWorkspaceService } from '@/views/customerPortal/customer-portal-workspace.service';

@Component({
    selector: '[app-topbar]',
    standalone: true,
    imports: [RouterModule, CommonModule, StyleClassModule, AppBreadcrumb, InputTextModule, ButtonModule, IconFieldModule, InputIconModule],
    template: `<div class="layout-topbar">
        <div class="topbar-start">
            <button #menubutton type="button" class="topbar-menubutton p-link p-trigger" (click)="onMenuButtonClick()">
                <i class="pi pi-bars"></i>
            </button>
            <nav app-breadcrumb class="topbar-breadcrumb"></nav>
        </div>

        <div class="topbar-end">
            <ul class="topbar-menu">
                <li class="topbar-search">
                 <h3 class="col-span-12 text-lg font-bold mt-4 mb-2">{{HomeCaption}}</h3>
                </li>
                <li *ngIf="showAssetUserSelector" class="topbar-search">
                    <label class="sr-only" for="customer-portal-user">Viewing data for</label>
                    <input id="customer-portal-user" class="p-inputtext p-component" list="customer-portal-asset-users" [value]="selectedAssetUserLabel" (change)="selectAssetUserByName($any($event.target).value)" placeholder="All Users" aria-label="Search asset user" />
                    <datalist id="customer-portal-asset-users">
                        <option value="All Users"></option>
                        <option *ngFor="let user of assetUsers" [value]="user.DisplayName"></option>
                    </datalist>
                </li>
             
                <li class="topbar-profile">
                    <button type="button" class="p-link" data-testid="profile-menu" (click)="onProfileButtonClick()">
                        <img src="/layout/images/avatar.png" alt="Profile" />
                    </button>
                </li>
            </ul>
        </div>
    </div>`
})
export class AppTopbar {
    @ViewChild('menubutton') menuButton!: ElementRef;

    HomeCaption: string = 'Customer Home'
    shortName: string = '';
    constructor(public layoutService: LayoutService,
        private loggedInUserService: LoggedInUserService,
        private readonly customerPortalUsers: CustomerPortalUserContextService,
        private readonly workspace: CustomerPortalWorkspaceService
    ) {
        const user = this.loggedInUserService.loggedInUser;

        if (this.loggedInUserService.isPlatformAdmin || user?.AccountType === 'Platform') {
            this.shortName = 'LeaseHive';
            this.HomeCaption = 'LeaseHive - Platform Administration';
            return;
        }

        this.shortName = user?.Tenant?.LegalName
            ?? user?.BrandPartner?.shortName
            ?? 'LeaseHive';
        this.HomeCaption = this.loggedInUserService.IsGlobalAdmin
            ? `${this.shortName} - Global Admin`
            : `${this.shortName} - ${user?.Role || 'User'} - Home`;
    }

    assetUsers: CustomerPortalAssetUserContext[] = [];
    get showAssetUserSelector(): boolean { return this.loggedInUserService.isCustomerPortalUser && this.customerPortalUsers.isCustomerAdmin; }
    get selectedAssetUserId(): number | null { return this.customerPortalUsers.selectedAssetUserId; }
    get selectedAssetUserLabel(): string { return this.customerPortalUsers.selectedUserLabel; }

    ngOnInit(): void {
        if (!this.showAssetUserSelector) return;
        this.workspace.assetUsers().subscribe({
            next: users => { this.assetUsers = users || []; this.customerPortalUsers.setAvailableUsers(this.assetUsers); }
        });
    }

    selectAssetUserByName(value: string): void {
        const selected = this.assetUsers.find(user => user.DisplayName === value.trim());
        this.customerPortalUsers.select(selected?.Id || null);
    }

    onMenuButtonClick() {
        this.layoutService.onMenuToggle();
    }

    onProfileButtonClick() {
        this.layoutService.showProfileSidebar();
    }

    onConfigButtonClick() {
        this.layoutService.showConfigSidebar();
    }
}
