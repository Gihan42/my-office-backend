import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveType } from '../entity/leave-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LeaveType])],
  exports: [TypeOrmModule],
})
export class LeaveTypeModule {}
