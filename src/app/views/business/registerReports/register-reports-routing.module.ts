import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegisterReportsComponent } from './register-reports.component';

const routes: Routes = [
    { path: 'billing-summary', component: RegisterReportsComponent, data: { registerKind: 'billing-summary', title: 'Billing Summary', breadcrumb: 'Billing Summary' } },
    { path: 'invoice-register', component: RegisterReportsComponent, data: { registerKind: 'invoice-register', title: 'Invoice Register', breadcrumb: 'Invoice Register' } },
    { path: 'collection-summary', component: RegisterReportsComponent, data: { registerKind: 'collection-summary', title: 'Collection Summary', breadcrumb: 'Collection Summary' } },
    { path: 'deposit-register', component: RegisterReportsComponent, data: { registerKind: 'deposit-register', title: 'Deposit Register', breadcrumb: 'Deposit Register' } },
    { path: 'tax-summary', component: RegisterReportsComponent, data: { registerKind: 'tax-summary', title: 'Tax Summary', breadcrumb: 'Tax Summary' } },
    { path: 'reconciliation', component: RegisterReportsComponent, data: { registerKind: 'reconciliation', title: 'Reconciliation Report', breadcrumb: 'Reconciliation Report' } }
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class RegisterReportsRoutingModule { }
