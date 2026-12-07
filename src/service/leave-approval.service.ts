import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LeaveApproval } from '../entity/leave-approval.entity.js';
import { Repository } from 'typeorm';
import { LeaveApprovalRepository } from '../repository/leave-approval.respository.js';
import { LeaveRequestRepository } from '../repository/leave-request.repository.js';
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository.js';
import { CreateLeaveApprovalDto } from '../dto/leave-approval/create-leave-approval.dto.js';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity.js';
import { LeaveRequest } from '../entity/leave-request.entity.js';
import { LeaveRequestStatus } from '../entity/enum/leave-request-status.js';
import { MailService } from './mail.service.js';
import { EmployeeRepository } from '../repository/employee.repository.js';

@Injectable()
export class LeaveApprovalService {
  constructor(
    @InjectRepository(LeaveApproval)
    private readonly leaveApprovalRepo: Repository<LeaveApproval>,
    private readonly leaveApprovalRepository: LeaveApprovalRepository,
    private readonly leaveRequsetRepository: LeaveRequestRepository,
    private readonly leaveBalanceRepository: EmployeeLeaveBalanceRepository,
    @InjectRepository(EmployeeLeaveBalance)
    private readonly employeeLeaveBalanceRepo: Repository<EmployeeLeaveBalance>,
    @InjectRepository(LeaveRequest)
    private readonly leaveRequsetRepo: Repository<LeaveRequest>,
    private readonly mailService: MailService,
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  async createLeaveApprovel(dto: CreateLeaveApprovalDto): Promise<string> {
    if (!dto.leaveRequestId) {
      throw new NotFoundException('leave request id not found');
    }
    const exsist =
      await this.leaveRequsetRepository.notCancelledLeaveRequestFindById(
        dto.leaveRequestId,
      );
    if (!exsist) {
      throw new NotFoundException('leave request not found');
    }
    const leaveBalance =
      await this.leaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        exsist.employeeId,
        exsist.leaveTypeId,
      );
    if (!leaveBalance) {
      throw new NotFoundException('leave request not found');
    }

    leaveBalance.usedDays = leaveBalance.usedDays + exsist.totalDays;
    leaveBalance.remainingDays = leaveBalance.remainingDays - exsist.totalDays;
    await this.employeeLeaveBalanceRepo.save(leaveBalance);
    exsist.status = LeaveRequestStatus.APPROVED;
    await this.leaveRequsetRepo.save(exsist);

    const approval = this.leaveApprovalRepo.create({
      leaveRequestId: dto.leaveRequestId,
      actionByEmployeeId: exsist.employeeId,
      action: dto.action,
      comment: dto.comment,
      actionDate: dto.actionDate ? new Date(dto.actionDate) : new Date(),
    });
    const leaveApproed = await this.leaveApprovalRepo.save(approval);

    if (leaveApproed) {
      const employee = await this.employeeRepository.employeeFindById(
        exsist.employeeId,
      );

      if (employee) {
        await this.mailService.sendLeaveDecision({
          to: employee.email,
          employeeName: employee.fullName,
          requestNo: exsist.requestNo,
          fromDate: new Date(exsist.fromDate).toLocaleDateString('en-CA'),
          toDate: new Date(exsist.toDate).toLocaleDateString('en-CA'),
          decision: LeaveRequestStatus.APPROVED,
          comment: dto.comment,
        });
      }
      return 'leave request is approved';
    } else {
      return 'something went wrong';
    }
  }
}
