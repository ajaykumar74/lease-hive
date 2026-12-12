import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@/shared/auth-guard.service';
import { AccountingJournalsComponent } from './accounting-journals.component';
import { JournalDetailsComponent } from './journal-details.component';

const routes: Routes = [
  { path: 'create', component: JournalDetailsComponent, canActivate: [AuthGuard] },
  { path: 'edit/:id', component: JournalDetailsComponent, canActivate: [AuthGuard] },
  { path: 'view/:id', component: JournalDetailsComponent, canActivate: [AuthGuard] },
  { path: '', component: AccountingJournalsComponent, canActivate: [AuthGuard] }
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class AccountingJournalsRoutingModule {}
