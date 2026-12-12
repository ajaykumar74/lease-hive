import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { RegisterReportsComponent } from './register-reports.component';
import { RegisterReportsRoutingModule } from './register-reports-routing.module';

@NgModule({ declarations: [RegisterReportsComponent], imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, MessageModule, TableModule, RegisterReportsRoutingModule] })
export class RegisterReportsModule { }
