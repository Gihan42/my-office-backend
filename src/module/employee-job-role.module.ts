import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeJobRole } from '../entity/employee-job-role.entity';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';
import { EmployeeJobRoleService } from '../service/employee-job-role.service';
import { JobRole } from '../entity/job-role.entity';
import { JobRoleRepository } from '../repository/job-role.repository';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeJobRole,JobRole])],
  exports: [TypeOrmModule,EmployeeJobRoleService,EmployeeJobRoleRepository],
  providers:[EmployeeJobRoleRepository,EmployeeJobRoleService,JobRoleRepository]
})
export class EmployeeJobRoleModule {}
