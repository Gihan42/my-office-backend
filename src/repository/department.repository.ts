import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Department } from '../entity/department.entity.js';
@Injectable()
export class DepartmentRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findDepartmentByName(name: string): Promise<Department> {
    const department = await this.dataSource.query(
      `SELECT * FROM department WHERE "departmentName" = $1 AND "status" = true`,
      [name],
    );
    return department[0] ?? null;
  }
  async findDepartmentById(id: number):Promise<Department|null> {
    const department = await this.dataSource.query(
      `SELECT * FROM department WHERE "id" = $1 AND "status" = true`,
      [id],
    );
    return department[0] ?? null;
  }
  async getAllDepartment(): Promise<Department[]> {
    return await this.dataSource.query(
      `SELECT * FROM department WHERE "status" = true`,
    );
  }

 
}
