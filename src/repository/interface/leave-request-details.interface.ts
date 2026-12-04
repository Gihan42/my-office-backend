export interface LeaveRequestDetails {
  empId:number
  employeeId: string;       
  employeeName: string;
  jobRole: string;
  departmentName: string | null;
  leaveRequestId:number;
  leaveRequestNo: string;
  leaveType: string;
  fromDate: Date;
  toDate: Date;
  totalDays: number;
  reason: string | null;
  status: string;
  submittedAt: Date;
  cancelledAt: Date | null;
  cancellationReason: string | null;
  year: number | null;
  allocatedDays: number | null;
  usedDays: number | null;
  remainingDays: number | null;
}