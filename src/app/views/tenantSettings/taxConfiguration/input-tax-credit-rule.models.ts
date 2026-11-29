export interface InputTaxCreditRule {
    Id: number;
    /** Organisation scope is represented by its GST registration in the ITC resolver. */
    OrganisationTaxRegistrationId?: number;
    /** GST registration of the purchasing party. */
    PurchasingTaxRegistrationId?: number;
    AssetCategoryId?: number;
    AssetTypeId?: number;
    IntendedUsageCode?: string;
    LeaseTypeCode?: string;
    TaxCode?: string;
    EligibilityCode: 'FULL' | 'PARTIAL' | 'BLOCKED';
    RecoveryPercentage: number;
    ExpectedRecoveryDays: number;
    NonRecoverableReason?: string;
    EffectiveFrom: string;
    EffectiveTo?: string;
    RecordStatus: 'ACTIVE' | 'INACTIVE';
    RowVersionStr: string;
}
export type InputTaxCreditRuleInput = Omit<InputTaxCreditRule, 'Id'>;
export interface InputTaxCreditRuleListResponse { Records: InputTaxCreditRule[]; TotalRecords: number; CanUpdate: boolean; }
