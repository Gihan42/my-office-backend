import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleLeaveAllocation } from '../entity/role-leave-allocation.entity';
import { LeaveAllocateService } from '../service/leave-allocate.service';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository';
import { LeaveTypeController } from '../controller/leave-type.controller';
import { LeaveAllocateController } from '../controller/leave-allocate.controller';
import { JobRoleRepository } from '../repository/job-role.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { JwtUtil } from '../util/jwt.util';
import { EmployeeLeaveBalanceModule } from './employee-leave-balance.module';
import { EmployeeJobRoleModule } from './employee-job-role.module';
import { RoleLeaveAllocateSeeder } from '../entity/seeder/role-leave-allocate.seeder';
import { JobRoleModule } from './job-role.module';
import { LeaveTypeModule } from './leave-type.module';
@Module({
  imports: [TypeOrmModule.forFeature([RoleLeaveAllocation]),EmployeeLeaveBalanceModule,EmployeeJobRoleModule,JobRoleModule,LeaveTypeModule],
  providers:[LeaveAllocateService,LeaveAllocateRepository,JobRoleRepository,LeaveTypeRepository,JwtUtil,RoleLeaveAllocateSeeder],
  controllers:[LeaveAllocateController],
  exports: [TypeOrmModule],
})
export class RoleLeaveAllocationModule {}
