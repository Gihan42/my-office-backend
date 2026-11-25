import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EmployeeJobRole } from '../../src/entity/employee-job-role.entity';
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
}
}
