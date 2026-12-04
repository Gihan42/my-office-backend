export interface DepartmentLeaveSummary {
  departmentId: string | null;
  departmentName: string;
  employeeId: string;
  employeeCode: string;
  fullName: string;
  leaveRequestCount: string; 
  totalLeaveDays: string;
  employeesOnLeave: number;
}