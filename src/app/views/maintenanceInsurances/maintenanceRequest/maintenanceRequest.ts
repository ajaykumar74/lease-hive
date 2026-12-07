import { IBase } from "@/shared/IBase";

export interface IMaintenanceRequest extends IBase {
	Id :number;
TenantId :number;
MaintenanceRequestNo :string;
AssetId :number;
MaintenanceScheduleId :number;
MaintenanceTypeId :number;
RequestSourceCode :string;
RequestedAt :Date;
RequestedByPartyId :number;
RequestedByUserId :number;
LocationId :number;
PriorityCode :string;
ProblemDescription :string;
StatusCode :string;
RecordStatus :string;
AssetDisplayName?: string;
MaintenanceScheduleDisplayName?: string;
MaintenanceTypeDisplayName?: string;
RequestedByPartyDisplayName?: string;
RequestedByUserDisplayName?: string;
LocationDisplayName?: string;
	AssetUserId?: number;
	AssetUserDisplayName?: string;
	CustomerPartyId?: number;
	CustomerDisplayName?: string;
	PreferredDate?: Date;
	PreferredTimeSlot?: string;
	PreferredServiceMode?: string;
	ConfirmedScheduledAt?: Date;
	ProposedScheduledAt?: Date;
	RescheduleReason?: string;
	RejectionReason?: string;
	ServiceProviderPartyId?: number;
	ServiceProviderDisplayName?: string;
	ServiceInstructions?: string;
	WorkOrderId?: number;
	WorkOrderNo?: string;

}
