import { IBase } from "@/shared/IBase";

export interface IAssetAcquisition extends IBase {
	Id :number;
AssetAcquisitionId :string;
TenantId :number;
AssetId :number;
SupplierPartyId :number;
SupplierPartyLocationId :number;
PurchaseOrderReference :string;
GoodsReceiptReference :string;
SupplierInvoiceReference :string;
AcquisitionDate :Date;
CurrencyCode :string;
BasicAmount :number;
IsPurchasePriceTaxInclusive: boolean;
TaxAmount :number;
PurchaseTaxComponentsJson?: string;
GrossAcquisitionCost: number;
RecoverableInputTaxAmount: number;
NonRecoverableInputTaxAmount: number;
OtherCapitalizableCost :number;
TotalAcquisitionCost :number;
CapitalisedAcquisitionCost: number;
EstimatedAcquisitionCost?: number;
EstimatedRecoverableInputTaxAmount?: number;
AcquisitionCostVariance: number;
RecoverableInputTaxVariance: number;
TaxMismatchRequiresReview: boolean;
CapitalizationDate :Date;
ProcurementSourceId :number;
AssetDisplayName?: string;
SupplierPartyDisplayName?: string;
SupplierPartyLocationDisplayName?: string;

}
