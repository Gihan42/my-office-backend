import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JobRole } from '../entity/job-role.entity.js';
import { plainToInstance } from 'class-transformer';
import { JobRoleView } from './interface/job-role-view.interface.js';
@Injectable()
export class JobRoleRepository {
  constructor(private readonly dataSource: DataSource) {}

  async employeeJobRoleFindByName(name: string): Promise<JobRole | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM job_role WHERE "roleName" = $1`,
      [name],
    );
    return rows[0] ? plainToInstance(JobRole, rows[0]) : null;
  }

  //   async employeeJobRoleFindById(id: number): Promise<JobRole | null> {
  //   const rows = await this.dataSource.query(
  //     `SELECT * FROM job_role WHERE "id" = $1`,
  //     [id],
  //   );
  //   return rows[0] ? plainToInstance(JobRole, rows[0]) : null;
  // }

  async employeeJobRoleFindById(id: number) {
    return this.dataSource.query(`SELECT * FROM job_role WHERE "id"=$1`, [id]);
  };

  async getJobRoleNameAndId():Promise<JobRoleView[]>{
    return this.dataSource.query(
      `SELECT "id","roleName" AS "jobRole" FROM job_role WHERE "status" = true`
    )
  };

 
}
