import { Injectable } from "@nestjs/common";
import { DataSource } from 'typeorm';

@Injectable()
export class EmployeeJobRoleRepository{
    constructor(private readonly dataSource: DataSource) {}
       
}