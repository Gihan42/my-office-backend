import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RoleLeaveAllocation } from '../entity/role-leave-allocation.entity.js';
import { RoleLeaveAllocationView } from './interface/role-leave-allocation-view.interface.js';

@Injectable()
export class LeaveAllocateRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findRoleLeaveAllocateById(
    id: number,
  ): Promise<RoleLeaveAllocation | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM role_leave_allocation WHERE "id" = $1 AND  "status"= true`,
      [id],
    );
    return rows[0] ?? null;
  }

  async findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
    roleId: number,
    roleTypeId: number,
  ) {
    return this.dataSource.query(
      `SELECT * FROM role_leave_allocation WHERE "jobRoleId" = $1 AND "leaveTypeId" = $2 AND "status" =true`,
      [roleId, roleTypeId],
    );
  }
  async findAllWithNames(): Promise<RoleLeaveAllocationView[]> {
    return this.dataSource.query(
      `SELECT
    rla.id,
    rla."jobRoleId",
    jr."roleName"       AS "jobRoleName",
    rla."leaveTypeId",
    lt."leaveTypeName"  AS "leaveTypeName",
    rla."annualEntitlement",
    rla.status,
    rla."createdAt",
    rla."updatedAt"
FROM role_leave_allocation rla
         INNER JOIN job_role jr  ON jr.id = rla."jobRoleId"
         INNER JOIN leave_type lt ON lt.id = rla."leaveTypeId" WHERE rla.status=true
ORDER BY rla.id`,
    );
  }

  async getAllActiveLeaveAllocation() {
    return this.dataSource.query(
      `SELECT  * FROM role_leave_allocation WHERE "status"=true`,
    );
  }

  async getAllLeaveAllocateByRoleId(roleId:number):Promise<RoleLeaveAllocation[]>{
    return await this.dataSource.query(`SELECT * FROM role_leave_allocation WHERE "jobRoleId"= $1 AND "status"=true`,[roleId])
  }
}
