import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LeaveRequest } from '../entity/leave-request.entity';

@Injectable()
export class LeaveRequestRepository {
  constructor(private readonly dataSource: DataSource) {}

  async notCancelledLeaveRequestFindById(
    id: number,
  ): Promise<LeaveRequest | null> {
    const row = await this.dataSource.query(
      `SELECT * FROM leave_request WHERE "id"=$1 AND "cancelledAt" IS NULL AND status='Pending'`,
      [id],
    );
    return row.length > 0 ? row[0] : null;
  }

  async getAllLeaveRequestByEmployeeId(empId: number): Promise<LeaveRequest[]> {
    return await this.dataSource.query(
      `SELECT * FROM leave_request WHERE "employeeId" =$1`,
      [empId],
    );
  }

  async getAllLeaveRequest(): Promise<LeaveRequest[]> {
    return await this.dataSource.query(`SELECT * FROM leave_request`);
  }

  async getCountInPendingStatus():Promise<number>{
    const count = await this.dataSource.query(`SELECT count(*) FROM leave_request WHERE status ='Pending'`)
    return count;
  }
}
