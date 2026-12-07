import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { UserSystemRole } from "../entity/user-system-role.entity.js";

@Injectable()
export class UserSystemRoleRepository{
    constructor(private readonly dataSource:DataSource){}

    async getUserSystemRoleByEmployeeIdAndRoleId(empId:number,roleId:number):Promise<UserSystemRole[]>{
        return await this.dataSource.query('SELECT * FROM user_system_role WHERE "employeeId"=$1 AND "systemRoleId"=$2 AND "status"=true',[empId,roleId])
    }

    async getUserSystemRolesByEmployeeId(empId: number): Promise<UserSystemRole[]> {
        return await this.dataSource.query(
            'SELECT * FROM user_system_role WHERE "employeeId"=$1 ORDER BY "assignedAt" DESC',
            [empId],
        );
    }

    async findSystemRoleIdByName(roleName: string): Promise<number | null> {
        const rows = await this.dataSource.query(
            'SELECT "id" FROM system_role WHERE "roleName"=$1 AND "status"=true LIMIT 1',
            [roleName],
        );
        return rows[0]?.id != null ? Number(rows[0].id) : null;
    }
}