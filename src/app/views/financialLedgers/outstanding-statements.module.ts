import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { OutstandingStatementsComponent } from './outstanding-statements.component';
import { OutstandingStatementsRoutingModule } from './outstanding-statements-routing.module';

@NgModule({ declarations: [OutstandingStatementsComponent], imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, MessageModule, TableModule, OutstandingStatementsRoutingModule] })
export class OutstandingStatementsModule { }
