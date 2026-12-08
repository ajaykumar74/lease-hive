import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { FinancialAdjustmentRelatedDetailsComponent } from './financial-adjustment-related-details.component';
@NgModule({ declarations: [FinancialAdjustmentRelatedDetailsComponent], imports: [CommonModule, RouterModule, ButtonModule, TableModule], exports: [FinancialAdjustmentRelatedDetailsComponent] })
export class FinancialAdjustmentRelatedDetailsModule {}
