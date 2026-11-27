export interface DepartmentLeaveGroup {
  departmentId: number | null;
  departmentName: string;
  totalLeaveDays: number;
  employees: {
    employeeId: number;
    employeeCode: string;
    fullName: string;
    leaveRequestCount: number;
    totalLeaveDays: number;
  }[];
}