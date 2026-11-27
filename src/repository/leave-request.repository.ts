import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LeaveRequest } from '../entity/leave-request.entity';
import { DepartmentLeaveSummary } from '../repository/interface/department-leave.interface';
import { LeaveRequestDetails } from './interface/leave-request-details.interface';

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

  async getCountInPendingStatus(): Promise<number> {
    const count = await this.dataSource.query(
      `SELECT count(*) FROM leave_request WHERE status ='Pending'`,
    );
    return count;
  }

  async getDepartmentEmployeeLeaves(
    fromDate: string,
    toDate: string,
    status: string,
  ): Promise<DepartmentLeaveSummary[]> {
    return this.dataSource.query(
      `SELECT
       dep."id"                         AS "departmentId",
       COALESCE(dep."departmentName", 'No Department') AS "departmentName",
       e."id"                           AS "employeeId",
       e."employeeId"                   AS "employeeCode",
       e."fullName"                     AS "fullName",
       COUNT(lr."id")                   AS "leaveRequestCount",
       SUM(
         LEAST(lr."toDate"::date, $2::date)
         - GREATEST(lr."fromDate"::date, $1::date) + 1
       )                                AS "totalLeaveDays"
     FROM leave_request lr
     INNER JOIN employee e        ON e."id" = lr."employeeId"
     LEFT JOIN  department dep    ON dep."id" = e."departmentId"
     WHERE lr."status" = $3
       AND lr."cancelledAt" IS NULL
       AND lr."fromDate"::date <= $2::date
       AND lr."toDate"::date   >= $1::date
     GROUP BY dep."id", dep."departmentName", e."id", e."employeeId", e."fullName"
     ORDER BY "departmentName", "fullName"`,
      [fromDate, toDate, status],
    );
  }

  async getAllLeaveRequestDetails(): Promise<LeaveRequestDetails[]> {
    return await this.dataSource.query(
      `
    SELECT
    e."id"                   AS "empId",    
    e."employeeId"            AS "employeeId",
    e."fullName"              AS "employeeName",
    jr."roleName"          AS "jobRole",
    d."departmentName"        AS "departmequestId",
    lr."id"                   AS "leaveRequestId",
    lr."requestNo"            AS "leaveRequestNo",
    lt."leaveTypeName"        AS "leaveType",
    lr."fromDate"             AS "fromDate",
    lr."toDate"               AS "toDate",
    lr."totalDays"            AS "totalDays",
    lr."reason"               AS "reason",
    lr."status"               AS "status",
    lr."submittedAt"          AS "submittedAt",
    lr."cancelledAt"          AS "cancelledAt",
    lr."cancellationReason"   AS "cancellationReason",
    elb."year"                AS "year",
    elb."allocatedDays"::float8 AS "allocatedDays",
    elb."usedDays"::float8      AS "usedDays",
    elb."remainingDays"::float8 AS "remainingDays"
FROM leave_request lr
         INNER JOIN employee e
                    ON e."id" = lr."employeeId"
         LEFT JOIN department d
                   ON d."id" = e."departmentId"
         INNER JOIN job_role jr
                    ON jr."id" = lr."jobRoleId"
         INNER JOIN leave_type lt
                    ON lt."id" = lr."leaveTypeId"
         LEFT JOIN employee_leave_balance elb
                   ON elb."employeeId"  = lr."employeeId"
                       AND elb."leaveTypeId" = lr."leaveTypeId"
                       AND elb."year"        = EXTRACT(YEAR FROM lr."fromDate")::int
ORDER BY lr."submittedAt" DESC;
    `,
    );
  }
}
