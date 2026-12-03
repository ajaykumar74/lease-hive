import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { TaxConfigurationService } from './tax-configuration.service';
import { TaxRule, TaxRuleInput, TaxRuleSearchRequest } from './tax-rule.models';
import { ISelectItem } from '@/shared/ISelectItem';
import { LoggedInUserService } from '@/shared/LoggedInUserService';
import { TaxClassificationManagementComponent } from './tax-classification-management.component';
import { InputTaxCreditRule, InputTaxCreditRuleInput } from './input-tax-credit-rule.models';

@Component({
    selector: 'app-tax-configuration',
    standalone: true,
    imports: [
        CommonModule, FormsModule, ButtonModule, CheckboxModule, DialogModule, InputNumberModule,
        InputTextModule, SelectModule, TableModule, TagModule, ToastModule, TooltipModule, TaxClassificationManagementComponent
    ],
    providers: [MessageService],
    templateUrl: './tax-configuration.component.html',
    styleUrl: './tax-configuration.component.scss'
})
export class TaxConfigurationComponent implements OnInit {
    records: TaxRule[] = [];
    totalRecords = 0;
    loading = false;
    saving = false;
    canUpdate = false;
    dialogVisible = false;
    detailVisible = false;
    editingId: number | null = null;
    selectedRule: TaxRule | null = null;
    error = '';

    filters: TaxRuleSearchRequest = { RecordStatus: 'ACTIVE', Take: 25 };
    form: TaxRuleInput = this.newForm();

    readonly taxTypeOptions = [
        { label: 'GST', value: 'GST' },
        { label: 'VAT', value: 'VAT' },
        { label: 'Sales Tax', value: 'SALES_TAX' },
        { label: 'Other', value: 'OTHER' }
    ];
    readonly treatmentOptions = [
        { label: 'Standard', value: 'STANDARD' },
        { label: 'Exempt', value: 'EXEMPT' },
        { label: 'Zero rated', value: 'ZERO_RATED' }
    ];
    readonly taxTreatmentDiscriminatorOptions = [
        { label: 'GST intra-state (CGST + SGST)', value: 'GST_INTRA' },
        { label: 'GST inter-state (IGST)', value: 'GST_INTER' }
    ];
    readonly statusOptions = [
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' }
    ];
    assetCategoryOptions: ISelectItem[] = [];
    itcRules: InputTaxCreditRule[] = [];
    itcDialogVisible = false;
    itcSaving = false;
    editingItcId: number | null = null;
    itcForm: InputTaxCreditRuleInput = this.newItcForm();
    taxCodeOptions: ISelectItem[] = [];
    leaseTypeOptions: ISelectItem[] = [];
    intendedUsageOptions: ISelectItem[] = [];
    organisationTaxRegistrationOptions: ISelectItem[] = [];
    purchasingTaxRegistrationOptions: ISelectItem[] = [];

    constructor(
        private readonly taxRules: TaxConfigurationService,
        private readonly messages: MessageService,
        private readonly loggedInUserService: LoggedInUserService) {}

    ngOnInit(): void {
        this.load();
        this.loadItcRules();
        this.loggedInUserService.getEntityLookupOptions('asset-categories').subscribe(options => this.assetCategoryOptions = options);
        this.loggedInUserService.getEntityLookupOptions('party-gst-registrations').subscribe(options => {
            this.organisationTaxRegistrationOptions = options;
            this.purchasingTaxRegistrationOptions = options;
        });
        this.leaseTypeOptions = this.loggedInUserService.getPicklistOptions('LeaseTypeCode');
        this.intendedUsageOptions = this.loggedInUserService.getPicklistOptions('IntendedUsageCode');
        this.taxRules.search({ RecordStatus: 'ACTIVE', Take: 100 }).subscribe({
            next: response => {
                const taxCodes = new Map<string, ISelectItem>();
                for (const rule of response.Records || []) {
                    if (!taxCodes.has(rule.TaxCode)) taxCodes.set(rule.TaxCode, { Id: rule.Id, Value: rule.TaxCode, Text: `${rule.TaxCode} — ${rule.TaxName}` });
                }
                this.taxCodeOptions = [...taxCodes.values()];
            },
            error: error => this.showError(this.errorMessage(error, 'Tax codes could not be loaded.'))
        });
    }

    loadItcRules(): void { this.taxRules.searchInputTaxCreditRules().subscribe({ next: response => { this.itcRules = response.Records || []; this.canUpdate = this.canUpdate || response.CanUpdate === true; }, error: error => this.showError(this.errorMessage(error, 'ITC rules could not be loaded.')) }); }
    openItcCreate(): void { this.editingItcId = null; this.itcForm = this.newItcForm(); this.itcDialogVisible = true; }
    openItcEdit(rule: InputTaxCreditRule): void { this.editingItcId = rule.Id; this.itcForm = { ...rule, EffectiveFrom: this.dateInput(rule.EffectiveFrom), EffectiveTo: rule.EffectiveTo ? this.dateInput(rule.EffectiveTo) : undefined }; this.itcDialogVisible = true; }
    eligibilityChanged(): void {
        if (this.itcForm.EligibilityCode === 'FULL') {
            this.itcForm.RecoveryPercentage = 100;
            this.itcForm.NonRecoverableReason = undefined;
        } else if (this.itcForm.EligibilityCode === 'BLOCKED') {
            this.itcForm.RecoveryPercentage = 0;
        }
    }

    saveItc(): void {
        if (this.itcSaving) return;
        const form = this.normalizedItcForm();
        if (!form.EffectiveFrom) {
            this.error = 'An effective start date is required.';
            return;
        }
        if (form.EffectiveTo && form.EffectiveTo < form.EffectiveFrom) {
            this.error = 'Effective end must be on or after the effective start.';
            return;
        }
        if ((form.EligibilityCode === 'PARTIAL' || form.EligibilityCode === 'BLOCKED') && !form.NonRecoverableReason) {
            this.error = 'A non-recoverable reason is required for partial and blocked ITC.';
            return;
        }
        this.itcSaving = true;
        this.error = '';
        const request = this.editingItcId ? this.taxRules.updateInputTaxCreditRule(this.editingItcId, form) : this.taxRules.createInputTaxCreditRule(form);
        request.subscribe({
            next: () => {
                this.itcDialogVisible = false;
                this.loadItcRules();
                this.messages.add({ severity: 'success', summary: 'ITC rule saved', detail: 'The effective-dated ITC policy has been updated.' });
            },
            error: error => this.error = this.errorMessage(error, 'ITC rule could not be saved.'),
            complete: () => this.itcSaving = false
        });
    }

    load(): void {
        this.loading = true;
        this.error = '';
        this.taxRules.search(this.filters).subscribe({
            next: response => {
                this.records = response.Records ?? [];
                this.totalRecords = response.TotalRecords ?? 0;
                this.canUpdate = response.CanUpdate === true;
            },
            error: error => this.error = this.errorMessage(error, 'Tax rules could not be loaded.'),
            complete: () => this.loading = false
        });
    }

    resetFilters(): void {
        this.filters = { RecordStatus: 'ACTIVE', Take: 25 };
        this.load();
    }

    scrollToSection(sectionId: string): void {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    openCreate(): void {
        if (!this.canUpdate) return;
        this.editingId = null;
        this.form = this.newForm();
        this.error = '';
        this.dialogVisible = true;
    }

    openEdit(rule: TaxRule): void {
        if (!this.canUpdate) return;
        this.editingId = rule.Id;
        this.form = this.toInput(rule);
        this.error = '';
        this.dialogVisible = true;

        // Open promptly from the list row, then replace it with the authoritative
        // detail response. This keeps the dialog responsive while preserving every
        // editable field, including the tax treatment discriminator.
        this.taxRules.get(rule.Id).subscribe({
            next: saved => {
                if (this.editingId === rule.Id && this.dialogVisible) this.form = this.toInput(saved);
            },
            error: error => this.showError(this.errorMessage(error, 'The latest tax rule details could not be loaded.'))
        });
    }

    openDetails(rule: TaxRule): void {
        this.taxRules.get(rule.Id).subscribe({
            next: saved => {
                this.selectedRule = saved;
                this.detailVisible = true;
            },
            error: error => this.showError(this.errorMessage(error, 'Tax rule details could not be loaded.'))
        });
    }

    save(): void {
        if (this.saving || !this.formValid()) return;
        this.saving = true;
        this.error = '';
        const request = this.editingId
            ? this.taxRules.update(this.editingId, this.normalizedForm())
            : this.taxRules.create(this.normalizedForm());
        request.subscribe({
            next: () => {
                this.messages.add({ severity: 'success', summary: 'Tax rule saved', detail: 'The tenant tax configuration has been updated.' });
                this.dialogVisible = false;
                this.load();
            },
            error: error => this.error = this.errorMessage(error, 'Tax rule could not be saved.'),
            complete: () => this.saving = false
        });
    }

    delete(rule: TaxRule): void {
        if (!this.canUpdate || !confirm(`Delete the ${rule.TaxCode} tax rule?`)) return;
        this.taxRules.delete(rule.Id, rule.RowVersionStr).subscribe({
            next: () => {
                this.messages.add({ severity: 'success', summary: 'Tax rule deleted', detail: 'The configuration rule has been removed.' });
                this.load();
            },
            error: error => this.showError(this.errorMessage(error, 'Tax rule could not be deleted.'))
        });
    }

    treatmentChanged(): void {
        if (this.form.TaxTreatmentCode === 'EXEMPT' || this.form.TaxTreatmentCode === 'ZERO_RATED') this.form.TaxRate = 0;
    }

    statusSeverity(status: string): 'success' | 'secondary' {
        return this.isActiveStatus(status) ? 'success' : 'secondary';
    }

    isActiveStatus(status: string | null | undefined): boolean {
        return status?.trim().toUpperCase() === 'ACTIVE';
    }

    treatmentLabel(treatment: string): string {
        return treatment === 'ZERO_RATED' ? 'Zero rated' : `${treatment.charAt(0)}${treatment.slice(1).toLowerCase()}`;
    }

    treatmentDiscriminatorLabel(discriminator: string | null | undefined): string {
        switch (discriminator?.trim().toUpperCase()) {
            case 'GST_INTRA': return 'GST intra-state';
            case 'GST_INTER': return 'GST inter-state';
            default: return 'Not specified';
        }
    }

    validationMessage(): string | null {
        if (!this.form.CountryCode?.trim() || !this.form.TaxTypeCode || !this.form.TaxCode?.trim() || !this.form.TaxName?.trim() || !this.form.EffectiveFrom) {
            return 'Country, type, code, name and effective start date are required.';
        }
        if (this.form.EffectiveTo && this.form.EffectiveTo < this.form.EffectiveFrom) {
            return 'Effective end must be on or after the effective start.';
        }
        if (this.form.TaxRate < 0 || this.form.TaxRate > 100) {
            return 'Tax rate must be between 0% and 100%.';
        }
        if ((this.form.TaxTreatmentCode === 'EXEMPT' || this.form.TaxTreatmentCode === 'ZERO_RATED') && this.form.TaxRate !== 0) {
            return 'Exempt and zero-rated rules must have a 0% rate.';
        }
        if (this.requiresGstSupplyType() && !this.form.TaxTreatmentDiscriminatorCode?.trim()) {
            return 'Select the GST supply type for this Indian lease or purchase tax rule.';
        }
        if (!this.form.AppliesToRental && !this.form.AppliesToServices && !this.form.AppliesToCharges) {
            return 'Select at least one taxable item type.';
        }
        return null;
    }

    requiresGstSupplyType(): boolean {
        return this.form.CountryCode?.trim().toUpperCase() === 'IN'
            && ['LEASE', 'PURCHASE'].includes(this.form.TransactionTypeCode?.trim().toUpperCase() ?? '');
    }

    private formValid(): boolean {
        const validationMessage = this.validationMessage();
        this.error = validationMessage ?? '';
        return validationMessage === null;
    }

    private normalizedForm(): TaxRuleInput {
        return {
            ...this.form,
            CountryCode: this.form.CountryCode.trim().toUpperCase(),
            JurisdictionCode: this.emptyToUndefined(this.form.JurisdictionCode)?.toUpperCase(),
            TaxTypeCode: this.form.TaxTypeCode.toUpperCase(),
            TaxCode: this.form.TaxCode.trim().toUpperCase(),
            TaxName: this.form.TaxName.trim(),
            TaxGroupCode: this.emptyToUndefined(this.form.TaxGroupCode)?.toUpperCase(),
            TaxTreatmentDiscriminatorCode: this.emptyToUndefined(this.form.TaxTreatmentDiscriminatorCode)?.toUpperCase(),
            RecordStatus: this.form.RecordStatus.toUpperCase()
        };
    }

    private toInput(rule: TaxRule): TaxRuleInput {
        return {
            ...rule,
            EffectiveFrom: this.dateInput(rule.EffectiveFrom),
            EffectiveTo: rule.EffectiveTo ? this.dateInput(rule.EffectiveTo) : undefined
        };
    }

    private newForm(): TaxRuleInput {
        return {
            CountryCode: '', JurisdictionCode: undefined, TaxTypeCode: 'GST', TaxCode: '', TaxName: '', TaxGroupCode: undefined, TaxTreatmentDiscriminatorCode: undefined,
            AssetCategoryId: undefined, LeaseTypeCode: undefined, TransactionTypeCode: undefined, RulePriority: undefined,
            TaxRate: 0, TaxTreatmentCode: 'STANDARD', AppliesToRental: true, AppliesToServices: true, AppliesToCharges: true,
            EffectiveFrom: this.dateInput(new Date().toISOString()), EffectiveTo: undefined, RecordStatus: 'ACTIVE', RowVersionStr: ''
        };
    }
    private newItcForm(): InputTaxCreditRuleInput { return { EligibilityCode: 'FULL', RecoveryPercentage: 100, ExpectedRecoveryDays: 0, EffectiveFrom: this.dateInput(new Date().toISOString()), RecordStatus: 'ACTIVE', RowVersionStr: '' }; }

    private normalizedItcForm(): InputTaxCreditRuleInput {
        const stringScope = (value: string | undefined) => this.emptyToUndefined(value)?.toUpperCase();
        const idScope = (value: number | undefined) => value && value > 0 ? value : undefined;
        return {
            ...this.itcForm,
            OrganisationTaxRegistrationId: idScope(this.itcForm.OrganisationTaxRegistrationId),
            PurchasingTaxRegistrationId: idScope(this.itcForm.PurchasingTaxRegistrationId),
            AssetCategoryId: idScope(this.itcForm.AssetCategoryId),
            AssetTypeId: idScope(this.itcForm.AssetTypeId),
            IntendedUsageCode: stringScope(this.itcForm.IntendedUsageCode),
            LeaseTypeCode: stringScope(this.itcForm.LeaseTypeCode),
            TaxCode: stringScope(this.itcForm.TaxCode),
            NonRecoverableReason: this.emptyToUndefined(this.itcForm.NonRecoverableReason),
            EligibilityCode: this.itcForm.EligibilityCode.toUpperCase() as InputTaxCreditRuleInput['EligibilityCode'],
            RecordStatus: this.itcForm.RecordStatus.toUpperCase() as InputTaxCreditRuleInput['RecordStatus']
        };
    }

    private dateInput(value: string | Date | null | undefined): string {
        if (!value) return '';
        if (value instanceof Date) {
            if (Number.isNaN(value.getTime())) return '';
            const month = String(value.getMonth() + 1).padStart(2, '0');
            const day = String(value.getDate()).padStart(2, '0');
            return `${value.getFullYear()}-${month}-${day}`;
        }
        return value.slice(0, 10);
    }

    private emptyToUndefined(value: string | null | undefined): string | undefined {
        const trimmed = value?.trim();
        return trimmed || undefined;
    }

    private showError(detail: string): void {
        this.messages.add({ severity: 'error', summary: 'Tax configuration', detail });
    }

    private errorMessage(error: any, fallback: string): string {
        return error?.error?.message || error?.error?.ErrorMessage || error?.message || fallback;
    }
}
