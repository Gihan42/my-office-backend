import { Injectable } from "@nestjs/common";
import { DataSource } from 'typeorm';

@Injectable()
export class EmployeeRepository{
    constructor(private readonly dataSource: DataSource) {}

    async employeeFindByEmail(email:string){
        return this.dataSource.query(`select * from employee where email =$1`,[email],)
    }
}