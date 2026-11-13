import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeJobRole } from '../entity/employee-job-role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeJobRole])],
  exports: [TypeOrmModule],
})
export class EmployeeJobRoleModule {}
