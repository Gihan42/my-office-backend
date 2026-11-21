import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';

@Injectable()
export class EmployeeLeaveBalanceRepository {
  constructor(private readonly dataSource: DataSource) {}

 async findActiveEmployeeJobRoles(): Promise<
  { employeeId: string; jobRoleId: string }[]
> {
  return this.dataSource.query(
    `SELECT ejr."employeeId", ejr."jobRoleId"
     FROM employee_job_role ejr
     INNER JOIN employee e ON e.id = ejr."employeeId"
     WHERE e.status = true
       AND ejr."endDate" IS NULL`,
  );
}

  async findActiveAllocations(): Promise<
    { jobRoleId: string; leaveTypeId: string; annualEntitlement: number }[]
  > {
    return this.dataSource.query(
      `SELECT rla."jobRoleId", rla."leaveTypeId", rla."annualEntitlement"
       FROM role_leave_allocation rla
       INNER JOIN leave_type lt ON lt.id = rla."leaveTypeId"
       WHERE rla.status = true AND lt.status = true`,
    );
  };

  async getAllEmployeeLeaveBalance(){
    return this.dataSource.query(`SELECT * FROM employee_leave_balance`)
  };

  async getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(employeeId:number,leaveTypeId:number):Promise<EmployeeLeaveBalance | null>{
    const row = await 
    this.dataSource.
    query(`SELECT * FROM employee_leave_balance WHERE "employeeId" = $1 AND "leaveTypeId" = $2 AND status=true`, [employeeId, leaveTypeId])
    return row[0] ?? null;
  };
}
