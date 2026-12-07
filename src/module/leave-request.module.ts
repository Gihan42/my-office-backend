import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveRequest } from '../entity/leave-request.entity.js';
import { LeaveRequestService } from '../service/leave-request.service.js';
import { LeaveRequestRepository } from '../repository/leave-request.repository.js';
import { EmployeeRepository } from '../repository/employee.repository.js';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { JwtUtil } from '../util/jwt.util.js';
import { LeaveRequestController } from '../controller/leave-request.controller.js';
import { MailService } from '../service/mail.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([LeaveRequest])],
  exports: [TypeOrmModule],
  providers:[LeaveRequestService,LeaveRequestRepository,EmployeeRepository,JobRoleRepository,LeaveTypeRepository,JwtUtil,MailService],
  controllers:[LeaveRequestController]
})
export class LeaveRequestModule {}
