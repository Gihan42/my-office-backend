import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveRequest } from '../entity/leave-request.entity';
import { LeaveRequestService } from '../service/leave-request.service';
import { LeaveRequestRepository } from '../repository/leave-request.repository';
import { EmployeeRepository } from '../repository/employee.repository';
import { JobRoleRepository } from '../repository/job-role.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { JwtUtil } from '../util/jwt.util';
import { LeaveRequestController } from '../controller/leave-request.controller';
import { MailService } from '../service/mail.service';

@Module({
  imports: [TypeOrmModule.forFeature([LeaveRequest])],
  exports: [TypeOrmModule],
  providers:[LeaveRequestService,LeaveRequestRepository,EmployeeRepository,JobRoleRepository,LeaveTypeRepository,JwtUtil,MailService],
  controllers:[LeaveRequestController]
})
export class LeaveRequestModule {}
