import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { AccountingPeriodsComponent } from './accounting-periods.component';
import { AccountingPeriodsRoutingModule } from './accounting-periods-routing.module';
@NgModule({ declarations: [AccountingPeriodsComponent], imports: [CommonModule, FormsModule, ButtonModule, TableModule, InputTextModule, TextareaModule, DropdownModule, AccountingPeriodsRoutingModule] }) export class AccountingPeriodsModule {}
