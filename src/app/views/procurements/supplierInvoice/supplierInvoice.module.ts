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
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';

import { SupplierInvoiceListComponent } from './supplierInvoice-list.component';
import { SupplierInvoiceCreateComponent } from './supplierInvoice-create.component';
import { SupplierInvoiceEditComponent } from './supplierInvoice-edit.component';
import { SupplierInvoiceViewComponent } from './supplierInvoice-view.component';
import { SupplierInvoiceRoutingModule } from './supplierInvoice-routing.module';
import { FinancialAdjustmentRelatedDetailsModule } from '../../billings/financialAdjustmentNotes/financial-adjustment-related-details.module';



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
		ConfirmDialogModule,
		TagModule,
		SupplierInvoiceRoutingModule,
		FinancialAdjustmentRelatedDetailsModule,
	],
	declarations: [
		SupplierInvoiceCreateComponent,
		SupplierInvoiceListComponent,
		SupplierInvoiceEditComponent,
		SupplierInvoiceViewComponent
	]
})
export class SupplierInvoiceModule { }


