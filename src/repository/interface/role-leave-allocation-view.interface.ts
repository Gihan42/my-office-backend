export interface RoleLeaveAllocationView {
  id: string;
  jobRoleId: string;
  jobRoleName: string;
  leaveTypeId: string;
  leaveTypeName: string;
  annualEntitlement: number;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
}