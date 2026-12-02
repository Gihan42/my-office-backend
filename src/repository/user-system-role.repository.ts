import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { UserSystemRole } from "../entity/user-system-role.entity";

@Injectable()
export class UserSystemRoleRepository{
    constructor(private readonly dataSource:DataSource){}

    async getUserSystemRoleByEmployeeIdAndRoleId(empId:number,roleId:number):Promise<UserSystemRole[]>{
        return await this.dataSource.query('SELECT * FROM user_system_role WHERE "employeeId"=$1 AND "systemRoleId"=$2 AND "status"=true',[empId,roleId])
    }
}