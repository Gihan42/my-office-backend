import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveType } from '../entity/leave-type.entity';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { LeaveTypeService } from '../service/leave-type.service';
import { LeaveTypeController } from '../controller/leave-type.controller';
import { JwtUtil } from '../util/jwt.util';
@Module({
  imports: [TypeOrmModule.forFeature([LeaveType])],
  providers:[LeaveTypeRepository,LeaveTypeService,JwtUtil],
  controllers:[LeaveTypeController],
  exports: [TypeOrmModule],
})
export class LeaveTypeModule {}
