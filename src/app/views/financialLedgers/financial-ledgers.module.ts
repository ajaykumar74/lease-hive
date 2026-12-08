import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { FinancialLedgersComponent } from './financial-ledgers.component';
import { FinancialLedgersRoutingModule } from './financial-ledgers-routing.module';

@NgModule({ declarations: [FinancialLedgersComponent], imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, MessageModule, TableModule, FinancialLedgersRoutingModule] })
export class FinancialLedgersModule { }
