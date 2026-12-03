import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveApproval } from '../entity/leave-approval.entity';
import { LeaveApprovalService } from '../service/leave-approval.service';
import { LeaveRequest } from '../entity/leave-request.entity';
import { LeaveRequestRepository } from '../repository/leave-request.repository';
import { LeaveApprovalRepository } from '../repository/leave-approval.respository';
import { EmployeeLeaveBalanceService} from '../service/employee-leave-balance.service'
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository';
import { LeaveApprovalController } from '../controller/leave-approval.controller';
import { JwtUtil } from '../util/jwt.util';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';
import { MailService } from '../service/mail.service';
import { EmployeeRepository } from '../repository/employee.repository';
@Module({ 
  imports: [TypeOrmModule.forFeature([LeaveApproval,EmployeeLeaveBalance,LeaveRequest])],
  exports: [TypeOrmModule],
  providers:[LeaveApprovalService,LeaveRequestRepository,LeaveApprovalRepository,LeaveRequestRepository,EmployeeLeaveBalanceRepository,JwtUtil,MailService,EmployeeRepository],
  controllers:[LeaveApprovalController]
})  
export class LeaveApprovalModule {}
