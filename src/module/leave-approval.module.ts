import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveApproval } from '../entity/leave-approval.entity.js';
import { LeaveApprovalService } from '../service/leave-approval.service.js';
import { LeaveRequest } from '../entity/leave-request.entity.js';
import { LeaveRequestRepository } from '../repository/leave-request.repository.js';
import { LeaveApprovalRepository } from '../repository/leave-approval.respository.js';
import { EmployeeLeaveBalanceService} from '../service/employee-leave-balance.service.js'
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository.js';
import { LeaveApprovalController } from '../controller/leave-approval.controller.js';
import { JwtUtil } from '../util/jwt.util.js';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity.js';
import { MailService } from '../service/mail.service.js';
import { EmployeeRepository } from '../repository/employee.repository.js';
@Module({ 
  imports: [TypeOrmModule.forFeature([LeaveApproval,EmployeeLeaveBalance,LeaveRequest])],
  exports: [TypeOrmModule],
  providers:[LeaveApprovalService,LeaveRequestRepository,LeaveApprovalRepository,LeaveRequestRepository,EmployeeLeaveBalanceRepository,JwtUtil,MailService,EmployeeRepository],
  controllers:[LeaveApprovalController]
})  
export class LeaveApprovalModule {}
