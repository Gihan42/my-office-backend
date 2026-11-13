import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveApproval } from '../entity/leave-approval.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LeaveApproval])],
  exports: [TypeOrmModule],
})
export class LeaveApprovalModule {}
