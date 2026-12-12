import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { FluidModule } from 'primeng/fluid';
import { MySharedModule } from '@/shared/shared.module';
import { FinancialAdjustmentNotesComponent } from './financial-adjustment-notes.component';
import { FinancialAdjustmentNoteDetailsComponent } from './financial-adjustment-note-details.component';
import { FinancialAdjustmentNotesRoutingModule } from './financial-adjustment-notes-routing.module';

@NgModule({
  declarations: [FinancialAdjustmentNotesComponent, FinancialAdjustmentNoteDetailsComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ButtonModule, CalendarModule, DropdownModule, InputNumberModule, InputTextModule, TableModule, FluidModule, MySharedModule, FinancialAdjustmentNotesRoutingModule]
})
export class FinancialAdjustmentNotesModule {}
