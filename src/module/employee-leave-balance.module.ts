import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository';
import { EmployeeLeaveBalanceService } from '../service/employee-leave-balance.service';
import { EmployeeRepository } from '../repository/employee.repository';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { EmployeeLeaveBalanceController } from '../controller/employee-leave-balance.controller';
import { JwtUtil } from '../util/jwt.util';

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
