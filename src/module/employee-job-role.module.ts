import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeJobRole } from '../entity/employee-job-role.entity.js';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository.js';
import { EmployeeJobRoleService } from '../service/employee-job-role.service.js';
import { JobRole } from '../entity/job-role.entity.js';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { EmployeeJobRoleController } from '../controller/employee-job-role.controller.js';
import { JwtUtil } from '../util/jwt.util.js';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeJobRole,JobRole])],
  exports: [TypeOrmModule,EmployeeJobRoleService,EmployeeJobRoleRepository],
  providers:[EmployeeJobRoleRepository,EmployeeJobRoleService,JobRoleRepository,JwtUtil],
  controllers:[EmployeeJobRoleController]
})
export class EmployeeJobRoleModule {}
