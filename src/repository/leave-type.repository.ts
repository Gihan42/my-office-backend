import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LeaveType } from '../entity/leave-type.entity.js';
import { CreateLeaveTypeDto } from '../dto/leave-type/create-leave-type.dto.js';
import { RoleTypeView } from './interface/role-type-view.interface.js';
@Injectable()
export class LeaveTypeRepository {
  constructor(private readonly dataSource: DataSource) {}

  async leaveTypeFindByName(leaveTypeName: string): Promise<LeaveType | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM leave_type WHERE "leaveTypeName" = $1 AND  "status"= true`,
      [leaveTypeName],
    );
    return rows[0] ?? null;
  }

  async leaveTypeFindById(id: number): Promise<LeaveType | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM leave_type WHERE "id" = $1 AND  "status"= true`,
      [id],
    );
    return rows[0] ?? null;
  }

  async getAllleaveType(): Promise<LeaveType[]> {
    const rows = await this.dataSource.query(
      `SELECT * FROM leave_type WHERE status = true`,
    );

    return rows;
  };

  async getRoleTypeNameAndId():Promise<RoleTypeView[]>{
      return this.dataSource.query(
        `SELECT "id","leaveTypeName" AS "roleType"  FROM leave_type WHERE "status" = true
`
      )
    }

  async FindByAvailableleaveTypeId(id: number): Promise<LeaveType | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM leave_type WHERE "id" = $1 AND  "status"= true AND "requiresApproval"=true
`,
      [id],
    );
    return rows[0] ?? null;
  }
}
