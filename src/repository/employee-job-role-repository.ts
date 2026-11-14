import { Injectable } from "@nestjs/common";
import { DataSource } from 'typeorm';

@Injectable()
export class EmployeeJobRoleRepository{
    constructor(private readonly dataSource: DataSource) {}

    async findJobRoleByEmpId(empId:number){
        return this.dataSource.query(`SELECT * FROM employee_job_role WHERE "employeeId"=$1`,[empId],)
    }
       
}