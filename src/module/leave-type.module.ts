import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveType } from '../entity/leave-type.entity.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { LeaveTypeService } from '../service/leave-type.service.js';
import { LeaveTypeController } from '../controller/leave-type.controller.js';
import { JwtUtil } from '../util/jwt.util.js';
@Module({
  imports: [TypeOrmModule.forFeature([LeaveType])],
  providers:[LeaveTypeRepository,LeaveTypeService,JwtUtil],
  controllers:[LeaveTypeController],
  exports: [TypeOrmModule],
})
export class LeaveTypeModule {}
