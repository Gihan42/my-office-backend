import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmployeeJobRole } from '../../src/entity/employee-job-role.entity.js';
import {EmployeeByRole} from '../repository/interface/employee-by-role.interface.js'

@Injectable()
export class EmployeeJobRoleRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findJobRoleByEmpId(empId: number) {
    return this.dataSource.query(
      `SELECT * FROM employee_job_role WHERE "employeeId"=$1`,
      [empId],
    );
  }

  async findJobRoleByEmpIdAndStatus(
    empId: number,
  ): Promise<EmployeeJobRole | null> {
    const row = await this.dataSource.query(
      `SELECT * FROM employee_job_role 
         WHERE "employeeId" = $1 AND "currentRole" = true AND "endDate" IS NULL`,
      [empId],
    );

    return row[0] ?? null;
  }

  async findByJobRoleInId(id: string): Promise<EmployeeJobRole[]> {
    return this.dataSource.query(
      `SELECT * FROM employee_job_role
     WHERE "jobRoleId" = $1`,
      [id],
    );
  }

  async getEmployeeByJobRole(jobRoleId: number) {
  return this.dataSource.query(
    `SELECT ejr.*
     FROM employee_job_role ejr
     INNER JOIN job_role jr ON jr."id" = ejr."jobRoleId"
     WHERE ejr."jobRoleId" = $1
       AND jr."status" = true`,
    [jobRoleId],
  );
};

async getEmployeesByJobRoles(jobRoleIds: number[]): Promise<EmployeeByRole[]> {
  if (!jobRoleIds?.length) return [];

  const rows = await this.dataSource.query(
    `SELECT DISTINCT
       e."id"        AS "id",
       e."employeeId" AS "employeeId",
       e."fullName"  AS "fullName",
       e."email"     AS "email",
       jr."id"       AS "jobRoleId",
       jr."roleName" AS "roleName"
     FROM employee_job_role ejr
     INNER JOIN employee e ON e."id" = ejr."employeeId"
     INNER JOIN job_role jr ON jr."id" = ejr."jobRoleId"
     WHERE ejr."jobRoleId" = ANY($1::bigint[])
       AND ejr."currentRole" = true
       AND e."status" = true
       AND jr."status" = true
     ORDER BY e."fullName" ASC`,
    [jobRoleIds],
  );

  return rows.map((r: any) => ({
    ...r,
    id: Number(r.id),
    jobRoleId: Number(r.jobRoleId),
  }));
}
}
