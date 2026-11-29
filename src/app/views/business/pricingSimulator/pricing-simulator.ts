import {
  ILeasePricingChargeInput,
  ILeasePricingInput,
  ILeasePricingResult,
  ILeasePricingScheduleLine,
  ILeasePricingServiceInput
} from '@/views/crm/quote/quotation-workspace';

/**
 * Transient API contract for the pricing simulator. It intentionally excludes
 * QuoteId and QuoteAssetId so the server can calculate without a draft quote.
 */
export interface IPricingSimulatorInput extends Omit<ILeasePricingInput, 'QuoteId' | 'QuoteAssetId'> {
  IsPurchasePriceTaxInclusive?: boolean;
  OtherCapitalizableCost?: number;
  /** Null/undefined selects the effective policy or tenant default; zero is an explicit override. */
  ItcBenefitPassThroughPercentage?: number | null;
  PurchaseTaxComponents?: PurchaseTaxComponent[];
  LeaseTypeCode?: string;
  EffectiveDate?: string;
  RateFactorPerPeriod?: number;
  AnnualFlatRate?: number;
  RentalSteps?: PricingSimulationRentalStep[];
  UsageUnit?: string;
  ExpectedUsagePerPeriod?: number;
  IncludedUsagePerPeriod?: number;
  UsageRatePerUnit?: number;
  FixedBaseRentalAmount?: number;
  TargetAnnualIrr?: number;
  IsTaxExempt?: boolean;
  TaxCountryCode?: string;
  TaxJurisdictionCode?: string;
  SupplierTaxRegistrationId?: number;
  SupplierRegistrationStateCode?: string;
  PurchasingRegistrationStateCode?: string;
  PurchasePlaceOfSupplyCode?: string;
  CustomerTaxRegistrationId?: number;
  LessorRegistrationStateCode?: string;
  CustomerPlaceOfSupplyCode?: string;
  TaxOverrideReason?: string;
  TaxComponents?: PricingSimulationTaxComponent[];
}

export interface PricingSimulationTaxComponent {
  TaxRuleId?: number;
  TaxCode: string;
  TaxName?: string;
  TaxTreatmentCode?: string;
  TaxJurisdictionCode?: string;
  TaxRate: number;
  TaxJurisdictionId?: number;
  AppliesToRental: boolean;
  AppliesToServices: boolean;
  AppliesToCharges: boolean;
}

export interface PricingSimulatorMethodOption {
  Code: string;
  Name: string;
}

export interface PricingSimulatorMethodOptions {
  DefaultPricingMethodCode: string;
  Methods: PricingSimulatorMethodOption[];
  Defaults: PricingSimulatorDefaults;
  Limits: PricingSimulatorLimits;
}

export interface PricingSimulatorDefaults {
  AnnualFundingRate: number;
  TargetAnnualIrr: number;
  EstimatedResidualValuePercent: number;
  TermMonths: number;
  BillingFrequency: string;
  PaymentTimingCode: string;
  ItcBenefitPassThroughPercentage: number;
  MonetaryRoundingDecimalPlaces: number;
}

export interface PricingSimulatorLimits {
  MinimumAnnualFundingRate: number;
  MaximumAnnualFundingRate: number;
  MinimumTargetAnnualIrr: number;
  MaximumTargetAnnualIrr: number;
  MinimumResidualValuePercent: number;
  MaximumResidualValuePercent: number;
  MinimumTermMonths: number;
  MaximumTermMonths: number;
  MinimumMonetaryRoundingDecimalPlaces: number;
  MaximumMonetaryRoundingDecimalPlaces: number;
}

export interface PricingSimulationRentalStep {
  FromPeriod: number;
  ToPeriod: number;
  RentalAmount: number;
}

export interface PricingSimulationTaxBreakdown {
  TaxRuleId?: number;
  TaxCode: string;
  TaxName?: string;
  TaxTreatmentCode?: string;
  TaxJurisdictionCode?: string;
  TaxRate: number;
  TaxJurisdictionId: number;
  TaxableAmount: number;
  TaxAmount: number;
}

export interface PricingSimulationTaxDetermination {
  Status: 'DETERMINED' | 'EXEMPT' | 'ZERO_RATED' | 'OVERRIDDEN' | 'REQUIRED' | string;
  Reason?: string;
  CountryCode?: string;
  JurisdictionCode?: string;
  TaxTreatmentCode?: string;
  TaxTreatmentDiscriminatorCode?: string;
  IsOverrideApplied: boolean;
  Components?: PricingTaxDeterminationComponent[];
  AppliedRules?: PricingTaxDeterminationRule[];
  DiagnosticMessages?: string[];
}

export interface PricingTaxDeterminationComponent {
  TaxRuleId?: number;
  TaxCode: string;
  TaxName?: string;
  TaxRate: number;
  TaxTreatmentCode?: string;
  TaxTreatmentDiscriminatorCode?: string;
}

export interface PricingTaxDeterminationRule {
  Id: number;
  RuleType: string;
  RuleCode: string;
  TaxGroupCode?: string;
  TaxTreatmentDiscriminatorCode?: string;
}

export interface PricingSimulationScheduleLine extends ILeasePricingScheduleLine {
  /** Included in BaseRentalAmount; shown separately to explain a usage projection. */
  UsageChargeAmount: number;
  CashFlowMonth: number;
  LessorInvestmentAmount: number;
  LessorRevenueAmount: number;
  LessorCostAmount: number;
  ItcRecoveryBenefitAmount: number;
  LessorNetCashFlowAmount: number;
  TaxExclusiveCustomerPaymentAmount: number;
  TaxAmount: number;
  TaxInclusiveCustomerPaymentAmount: number;
  TaxBreakdown: PricingSimulationTaxBreakdown[];
}

export interface PricingSimulationResult extends ILeasePricingResult {
  MonetaryRoundingDecimalPlaces: number;
  AcquisitionCost: AcquisitionCostResult;
  DefaultItcBenefitPassThroughPercentage: number;
  AppliedItcBenefitPassThroughPercentage: number;
  PassThroughSource: 'POLICY_DEFAULT' | 'TENANT_DEFAULT' | 'SIMULATOR_OVERRIDE' | 'QUOTATION_POLICY' | string;
  AppliedPricingPolicyCode?: string;
  AppliedPricingPolicyName?: string;
  CommercialITCBenefitAmount: number;
  RetainedITCBenefitAmount: number;
  EffectivePricingPrincipal: number;
  /** Already included in PeriodicBaseRental and TotalBaseRentalPayments. */
  PeriodicUsageChargeAmount: number;
  TotalUsageChargePayments: number;
  TargetAnnualIrr: number;
  AchievedAnnualIrr: number;
  TotalLessorRevenueAmount: number;
  TotalLessorCostAmount: number;
  TotalNetLessorCashFlowAmount: number;
  TaxExclusivePayableAmount: number;
  TotalTaxAmount: number;
  TaxInclusivePayableAmount: number;
  TotalCashOutflowIncludingTaxAndRefundableDeposit: number;
  TaxBreakdown: PricingSimulationTaxBreakdown[];
  PurchaseTaxDetermination: PricingSimulationTaxDetermination;
  InputTaxCreditDetermination: PricingSimulationTaxDetermination;
  OutputTaxDetermination: PricingSimulationTaxDetermination;
  TaxDetermination: PricingSimulationTaxDetermination;
  Schedule: PricingSimulationScheduleLine[];
}

export interface PurchaseTaxComponent {
  TaxCode: string;
  TaxName?: string;
  TaxRate: number;
  TaxAmount?: number;
  ItcEligibilityCode?: 'FULL' | 'PARTIAL' | 'BLOCKED' | string;
  RecoveryPercentage: number;
  ExpectedRecoveryDays: number;
  NonRecoverableReason?: string;
}

export interface AcquisitionCostResult {
  BasicAssetCost: number;
  IsPurchasePriceTaxInclusive: boolean;
  PurchaseTaxAmount: number;
  PurchaseTaxBreakdown: Array<PurchaseTaxComponent & { TaxAmount: number; RecoverableInputTax: number; NonRecoverableInputTax: number }>;
  GrossPurchaseAmount: number;
  GrossAcquisitionCost: number;
  RecoverableInputTax: number;
  NonRecoverableInputTax: number;
  RecoverableITC: number;
  NonRecoverableITC: number;
  OtherCapitalizableCost: number;
  CommercialITCBenefit: number;
  RetainedITCBenefit: number;
  GrossAcquisitionCashOutflow: number;
  NetAcquisitionCost: number;
  EffectivePricingPrincipal: number;
  ItcBenefitPassThroughPercentage: number;
  IsItcDeterminationRequired: boolean;
  ItcDeterminationReason?: string;
  ExpectedRecoveryDays: number;
}

export interface PricingSimulationServiceInput extends ILeasePricingServiceInput {
  LessorCostAmount?: number;
}

export interface PricingSimulationChargeInput extends ILeasePricingChargeInput {
  LessorCostAmount?: number;
}
