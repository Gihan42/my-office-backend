import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity.js';
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository.js';
import { EmployeeLeaveBalanceService } from '../service/employee-leave-balance.service.js';
import { EmployeeRepository } from '../repository/employee.repository.js';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository.js';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { EmployeeLeaveBalanceController } from '../controller/employee-leave-balance.controller.js';
import { JwtUtil } from '../util/jwt.util.js';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeLeaveBalance])],
  exports: [TypeOrmModule,EmployeeLeaveBalanceService],
  providers: [
    EmployeeLeaveBalanceRepository,
    EmployeeLeaveBalanceService,
    EmployeeRepository,
    EmployeeJobRoleRepository,
    LeaveAllocateRepository,
    LeaveTypeRepository,
    JwtUtil,
    LeaveAllocateRepository
  ],
  controllers: [EmployeeLeaveBalanceController],
})
export class EmployeeLeaveBalanceModule {}
