import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeLeaveBalance])],
  exports: [TypeOrmModule],
})
export class EmployeeLeaveBalanceModule {}
