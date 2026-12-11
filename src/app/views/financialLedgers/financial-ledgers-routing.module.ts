import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@/shared/auth-guard.service';
import { FinancialLedgersComponent } from './financial-ledgers.component';

const routes: Routes = [{ path: '', component: FinancialLedgersComponent, canActivate: [AuthGuard] }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class FinancialLedgersRoutingModule { }
