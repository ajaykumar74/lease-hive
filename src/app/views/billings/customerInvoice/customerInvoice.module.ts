import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AutoCompleteModule } from "primeng/autocomplete";
import { CalendarModule } from "primeng/calendar"; 
import { DropdownModule } from "primeng/dropdown"; 
import { InputNumberModule } from "primeng/inputnumber"; 
import {TextareaModule} from 'primeng/textarea';
import { InputTextModule } from "primeng/inputtext"; 
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button'; 
import { RadioButtonModule } from 'primeng/radiobutton'; 
import { InputGroupModule } from 'primeng/inputgroup';
import { ReactiveFormsModule } from '@angular/forms'; 
import { MySharedModule } from '@/shared/shared.module';
import { TableModule } from 'primeng/table';
import { FluidModule } from 'primeng/fluid';
import { PaginatorModule } from 'primeng/paginator';
import { TabsModule } from 'primeng/tabs';

import { CustomerInvoiceListComponent } from './customerInvoice-list.component';
import { CustomerInvoiceCreateComponent } from './customerInvoice-create.component';
import { CustomerInvoiceEditComponent } from './customerInvoice-edit.component';
import { CustomerInvoiceViewComponent } from './customerInvoice-view.component';
import { CustomerInvoiceRoutingModule } from './customerInvoice-routing.module';
import { FinancialAdjustmentRelatedDetailsModule } from '../financialAdjustmentNotes/financial-adjustment-related-details.module';



@NgModule({
	imports: [
		CommonModule,
		FormsModule, 
		ReactiveFormsModule, 
		AutoCompleteModule, 
		CalendarModule, 
		DropdownModule, 
		TableModule,
		InputNumberModule, 
		TextareaModule,
		RadioButtonModule,
		InputTextModule, 
		CheckboxModule,
		ButtonModule,
		InputGroupModule, 
		MySharedModule, 
		FluidModule,
		PaginatorModule,
		TabsModule,
		CustomerInvoiceRoutingModule,
		FinancialAdjustmentRelatedDetailsModule,
	],
	declarations: [
		CustomerInvoiceCreateComponent,
		CustomerInvoiceListComponent,
		CustomerInvoiceEditComponent,
		CustomerInvoiceViewComponent
	]
})
export class CustomerInvoiceModule { }


