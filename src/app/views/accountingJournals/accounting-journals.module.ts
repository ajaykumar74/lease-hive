import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { MySharedModule } from '@/shared/shared.module';
import { AccountingJournalsComponent } from './accounting-journals.component';
import { JournalDetailsComponent } from './journal-details.component';
import { AccountingJournalsRoutingModule } from './accounting-journals-routing.module';

@NgModule({
  declarations: [AccountingJournalsComponent, JournalDetailsComponent],
  imports: [CommonModule, FormsModule, ButtonModule, DropdownModule, InputNumberModule, InputTextModule, TableModule, TextareaModule, MySharedModule, AccountingJournalsRoutingModule]
})
export class AccountingJournalsModule {}
