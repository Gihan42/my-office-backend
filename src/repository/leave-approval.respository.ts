import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class LeaveApprovalRepository{
   constructor(
    private readonly dataSource :DataSource
   ){} 
}