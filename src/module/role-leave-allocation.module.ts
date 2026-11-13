import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleLeaveAllocation } from '../entity/role-leave-allocation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RoleLeaveAllocation])],
  exports: [TypeOrmModule],
})
export class RoleLeaveAllocationModule {}
