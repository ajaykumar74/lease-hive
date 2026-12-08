import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FinancialReportsComponent } from './financial-reports.component';
const routes: Routes = [{ path: '', component: FinancialReportsComponent, data: { kind: 'dashboard' } }, { path: 'dashboard', component: FinancialReportsComponent, data: { kind: 'dashboard' } }, { path: 'trial-balance', component: FinancialReportsComponent, data: { kind: 'trial-balance' } }, { path: 'profit-loss', component: FinancialReportsComponent, data: { kind: 'profit-loss' } }, { path: 'balance-sheet', component: FinancialReportsComponent, data: { kind: 'balance-sheet' } }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] }) export class FinancialReportsRoutingModule { }
