import { Module } from "@nestjs/common";
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from "../entity/department.entity";
import { DepartmentRepository } from "../repository/department.repository";
import { DepartmentService } from "../service/department.service";
import { JwtUtil } from "../util/jwt.util";
import { DepartmentController } from "../controller/department.controller";
import { DepartmentSeeder } from "../entity/seeder/department.seeder";
@Module({
      imports: [TypeOrmModule.forFeature([Department])],
      exports: [TypeOrmModule,DepartmentService,DepartmentRepository],
      providers:[DepartmentRepository,DepartmentService,JwtUtil,DepartmentSeeder],
      controllers:[DepartmentController]
})
export class DepartmentModules{}