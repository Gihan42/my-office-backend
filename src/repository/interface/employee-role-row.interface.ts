export interface EmployeeRoleRow {
  id:number;
  employeeId: string;
  email: string;
  joinDate: Date;
  fullName: string;
  nic: string;
  address1: string;
  address2: string | null;
  type: string;
  contact1: string;
  contact2: string | null;
  department: string | null;
  google: boolean;
  jobRole: string | null;
  roleStart: Date | null;
  roleEnd: Date | null;
}