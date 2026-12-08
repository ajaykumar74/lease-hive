import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { AccountingConfigurationComponent } from './accounting-configuration.component';
import { AccountingConfigurationRoutingModule } from './accounting-configuration-routing.module';
@NgModule({ declarations: [AccountingConfigurationComponent], imports: [CommonModule, FormsModule, ButtonModule, TableModule, InputTextModule, TextareaModule, AccountingConfigurationRoutingModule] }) export class AccountingConfigurationModule {}
