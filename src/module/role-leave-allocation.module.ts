import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleLeaveAllocation } from '../entity/role-leave-allocation.entity.js';
import { LeaveAllocateService } from '../service/leave-allocate.service.js';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository.js';
import { LeaveTypeController } from '../controller/leave-type.controller.js';
import { LeaveAllocateController } from '../controller/leave-allocate.controller.js';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { JwtUtil } from '../util/jwt.util.js';
import { EmployeeLeaveBalanceModule } from './employee-leave-balance.module.js';
import { EmployeeJobRoleModule } from './employee-job-role.module.js';
import { RoleLeaveAllocateSeeder } from '../entity/seeder/role-leave-allocate.seeder.js';
import { JobRoleModule } from './job-role.module.js';
import { LeaveTypeModule } from './leave-type.module.js';
@Module({
  imports: [TypeOrmModule.forFeature([RoleLeaveAllocation]),EmployeeLeaveBalanceModule,EmployeeJobRoleModule,JobRoleModule,LeaveTypeModule],
  providers:[LeaveAllocateService,LeaveAllocateRepository,JobRoleRepository,LeaveTypeRepository,JwtUtil,RoleLeaveAllocateSeeder],
  controllers:[LeaveAllocateController],
  exports: [TypeOrmModule],
})
export class RoleLeaveAllocationModule {}
