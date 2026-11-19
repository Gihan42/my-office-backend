import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Employee } from '../entity/employee.entity';
@Injectable()
export class EmployeeRepository {
  constructor(private readonly dataSource: DataSource) {}

  async employeeFindByEmail(email: string): Promise<Employee | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM employee WHERE email = $1`,
      [email],
    );
    return rows[0] ?? null;
  };

  async employeeFindById(id: number): Promise<Employee | null> {
    const rows = await this.dataSource.query(
      `SELECT * FROM employee WHERE id = $1`,
      [id],
    );
    return rows[0] ?? null;
  };

  async getAllActiveEmployee():Promise<Employee[]>{
        return this.dataSource.query(`SELECT * FROM employee WHERE "status" = true`)
  }



}
