import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Employee } from '../entity/employee.entity.js';
import { EmployeeRoleRow } from '../repository/interface/employee-role-row.interface.js';

@Injectable()
export class EmployeeRepository {
  constructor(private readonly dataSource: DataSource) {}

  async employeeFindByEmail(email: string): Promise<Employee | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM employee WHERE email = $1`,
      [email],
    );
    return rows[0] ?? null;
  }

  async employeeFindById(id: number): Promise<Employee | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM employee WHERE id = $1`,
      [id],
    );
    return rows[0] ?? null;
  }

  async getAllActiveEmployee(): Promise<Employee[]> {
    return this.dataSource.query(
      `SELECT * FROM employee WHERE "status" = true`,
    );
  }

  //   async generateEmployeeId(): Promise<string> {
  //     const empId = await this.dataSource
  //       .query(`SELECT 'EMP' || LPAD((COALESCE(MAX(CAST(SUBSTRING("employeeId" FROM 4) AS BIGINT)), 0) + 1)::text, 3, '0') AS next_id
  // FROM employee
  // WHERE "employeeId" ~ '^EMP[0-9]+$'`);

  //     return empId;
  //   }

  async getAllActiveWithRoles(): Promise<EmployeeRoleRow[]> {
    return await this.dataSource.query(`
SELECT DISTINCT ON (e."id")
    e."id"                 AS "id",
    e."employeeId"        AS "employeeId",
    e."email"             AS "email",
    e."joinDate"          AS "joinDate",
    e."fullName"          AS "fullName",
    e."nic"               AS "nic",
    e."address1"          AS "address1",
    e."address2"          AS "address2",
    e."empType"           AS "type",
    e."contact1"          AS "contact1",
    e."contact2"          AS "contact2",
    d."departmentName"    AS "department",
    e."googleAccount"     AS "google",
    COALESCE(jr."roleName", sr."roleName")      AS "jobRole",
    COALESCE(usr."assignedAt", ejr."startDate") AS "roleStart",
    COALESCE(usr."endDate", ejr."endDate")      AS "roleEnd"
FROM employee e
         LEFT JOIN department d
                   ON d."id" = e."departmentId"
         LEFT JOIN employee_job_role ejr
                   ON ejr."employeeId" = e."id" AND ejr."currentRole" = true
         LEFT JOIN job_role jr
                   ON jr."id" = ejr."jobRoleId"
         LEFT JOIN user_system_role usr
                   ON usr."employeeId" = e."id" AND usr."status" = true
         LEFT JOIN system_role sr
                   ON sr."id" = usr."systemRoleId"
WHERE e."status" = true
ORDER BY e."id" DESC, usr."assignedAt" DESC NULLS LAST, ejr."startDate" DESC NULLS LAST
    `);
  }

async generateEmployeeId(): Promise<string> {
  const result = await this.dataSource.query(`
    SELECT COALESCE(MAX(CAST(SUBSTRING("employeeId" FROM 4) AS INTEGER)), 0) AS max
    FROM employee
    WHERE "employeeId" ~ '^EMP[0-9]{1,9}$'
  `);

  const nextNumber = Number(result[0].max) + 1;
  return `EMP${nextNumber.toString().padStart(4, '0')}`;
}
}
