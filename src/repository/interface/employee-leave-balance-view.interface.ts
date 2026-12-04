export interface EmployeeLeaveBalanceView {
  id: string;
  employeeId: string;
  leaveTypeName: string;
  year: number;
  allocatedDays: number;
  usedDays: number;
  remainingDays: number;
}