import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@/shared/auth-guard.service';
import { OutstandingStatementsComponent } from './outstanding-statements.component';

const routes: Routes = [{ path: '', component: OutstandingStatementsComponent, canActivate: [AuthGuard] }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class OutstandingStatementsRoutingModule { }
