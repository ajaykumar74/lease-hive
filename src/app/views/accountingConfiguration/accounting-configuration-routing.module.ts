import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@/shared/auth-guard.service';
import { AccountingConfigurationComponent } from './accounting-configuration.component';
const routes: Routes = [{ path: '', component: AccountingConfigurationComponent, canActivate: [AuthGuard] }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] }) export class AccountingConfigurationRoutingModule {}
