import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { FinancialReportsComponent } from './financial-reports.component';
import { FinancialReportsRoutingModule } from './financial-reports-routing.module';
@NgModule({ declarations: [FinancialReportsComponent], imports: [CommonModule, FormsModule, RouterModule, ButtonModule, ChartModule, InputTextModule, MessageModule, TableModule, FinancialReportsRoutingModule] })
export class FinancialReportsModule { }
