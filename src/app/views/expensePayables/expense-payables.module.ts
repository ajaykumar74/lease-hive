import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ExpensePayablesComponent } from './expense-payables.component';
import { ExpensePayablesRoutingModule } from './expense-payables-routing.module';

@NgModule({
    declarations: [ExpensePayablesComponent],
    imports: [CommonModule, FormsModule, ButtonModule, DropdownModule, InputTextModule, TableModule, ExpensePayablesRoutingModule]
})
export class ExpensePayablesModule {}
