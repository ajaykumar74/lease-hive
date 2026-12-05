import { IBase } from "@/shared/IBase";

export interface IMaintenanceWorkOrder extends IBase {
	Id :number;
TenantId :number;
WorkOrderNo :string;
AssetId :number;
MaintenanceRequestId :number;
MaintenanceScheduleId :number;
LeaseContractId :number;
LeaseContractAssetId :number;
MaintenanceTypeId :number;
ServiceProviderPartyId :number;
ServiceLocationId :number;
ResponsibleOrganisationUnitId :number;
PriorityCode :string;
WorkOrderStatusCode :string;
PlannedStartAt :Date;
ActualStartAt :Date;
ActualEndAt :Date;
ExpectedCompletionAt?: Date;
AssetName?: string;
MaintenanceTypeName?: string;
ServiceProviderName?: string;
MaintenanceRequestNo?: string;
Description?: string;
Remarks?: string;
EstimateAmount :number;
ActualAmount :number;
ActualMeterReading?: number;
MeterUomCode?: string;
ExecutionRemarks?: string;
SubmittedForVerificationAt?: Date;
VerifiedByUserId?: number;
VerifiedAt?: Date;
VerificationRemarks?: string;
ActualCost?: number;
CostVariance?: number;
OverallProgressPercent?: number;
EstimatedAmount?: number;
ApprovedAmount?: number;
EstimateApprovalStatus?: string;
CurrencyCode :string;
CustomerChargeable : boolean;
InsuranceClaimId :number;
RecordStatus :string;

}
