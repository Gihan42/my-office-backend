import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { JobRole } from '../entity/job-role.entity';
import { plainToInstance } from 'class-transformer';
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
}
