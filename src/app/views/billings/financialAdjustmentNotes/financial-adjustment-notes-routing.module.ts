import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FinancialAdjustmentNotesComponent } from './financial-adjustment-notes.component';
import { FinancialAdjustmentNoteDetailsComponent } from './financial-adjustment-note-details.component';

const routes: Routes = [
  { path: 'create', component: FinancialAdjustmentNoteDetailsComponent },
  { path: 'edit/:id', component: FinancialAdjustmentNoteDetailsComponent },
  { path: 'view/:id', component: FinancialAdjustmentNoteDetailsComponent },
  { path: '', component: FinancialAdjustmentNotesComponent }
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class FinancialAdjustmentNotesRoutingModule {}
