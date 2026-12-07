import { Module } from "@nestjs/common";
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from "../entity/department.entity.js";
import { DepartmentRepository } from "../repository/department.repository.js";
import { DepartmentService } from "../service/department.service.js";
import { JwtUtil } from "../util/jwt.util.js";
import { DepartmentController } from "../controller/department.controller.js";
import { DepartmentSeeder } from "../entity/seeder/department.seeder.js";
@Module({
      imports: [TypeOrmModule.forFeature([Department])],
      exports: [TypeOrmModule,DepartmentService,DepartmentRepository],
      providers:[DepartmentRepository,DepartmentService,JwtUtil,DepartmentSeeder],
      controllers:[DepartmentController]
})
export class DepartmentModules{}