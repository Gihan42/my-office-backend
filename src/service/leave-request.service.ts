import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LeaveRequest } from '../entity/leave-request.entity.js';
import { Repository } from 'typeorm';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { EmployeeRepository } from '../repository/employee.repository.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { LeaveRequestRepository } from '../repository/leave-request.repository.js';
import { CreateLeaveRequestDto } from '../dto/leave-request/create-leave-request.dto.js';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception.js';
import { LeaveRequestStatus } from '../entity/enum/leave-request-status.js';
import { DepartmentLeaveSummary } from '../repository/interface/department-leave.interface.js';
import { DepartmentLeaveGroup } from '../repository/interface/department-leave-group.interface.js';
import { LeaveRequestDetails } from '../repository/interface/leave-request-details.interface.js';
import { MailService } from './mail.service.js';

@Injectable()
export class LeaveRequestService {
  constructor(
    @InjectRepository(LeaveRequest)
    private readonly leaveRequestRepo: Repository<LeaveRequest>,
    private readonly leaveRequestRepository: LeaveRequestRepository,
    private readonly employeeRepository: EmployeeRepository,
    private readonly jobRoleRepository: JobRoleRepository,
    private readonly leaveTypeRepository: LeaveTypeRepository,
    private readonly mailService: MailService,
  ) {}

  async createLeaveRequset(dto: CreateLeaveRequestDto): Promise<string> {
    if (!(await this.employeeRepository.employeeFindById(dto.employeeId))) {
      throw new NotFoundException('not found record related to employee id');
    }
    if (
      !(await this.jobRoleRepository.employeeJobRoleFindById(dto.jobRoleId))
    ) {
      throw new NotFoundException('not found record related to job role id');
    }
    if (
      !(await this.leaveTypeRepository.FindByAvailableleaveTypeId(
        dto.leaveTypeId,
      ))
    ) {
      throw new NotFoundException('not found record related to leave type id');
    }
    const requestNo = this.buildRequestNo(dto);

    const exists = await this.leaveRequestRepo.findOneBy({ requestNo });
    if (exists) {
      throw new CustomAlreadyExistException(
        'leave request already exists for these dates',
        '',
        409,
      );
    }

    const leaveRequest = this.leaveRequestRepo.create({
      ...dto,
      requestNo,
    });

    const saved = await this.leaveRequestRepo.save(leaveRequest);

    if (saved) {
      return 'Leave request sent successfully';
    } else {
      return 'Leave request not sent ';
    }
  }

  private buildRequestNo(dto: CreateLeaveRequestDto): string {
    const from = dto.fromDate.slice(0, 10).replace(/-/g, '');
    const to = dto.toDate.slice(0, 10).replace(/-/g, '');
    return `LR-${from}-${to}-${dto.employeeId}`;
  }

  async cancelLeaveRequest(
    id: number,
    cancellationReason: string,
  ): Promise<string> {
    const exsist =
      await this.leaveRequestRepository.notCancelledLeaveRequestFindById(id);
    if (!exsist) {
      throw new NotFoundException('can not find leave request');
    } else {
      exsist.status = LeaveRequestStatus.CANCELED;
      exsist.updatedAt = new Date();
      exsist.cancelledAt = new Date();
      exsist.cancellationReason = cancellationReason;
      await this.leaveRequestRepo.save(exsist);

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
          decision: LeaveRequestStatus.CANCELED,
          comment: cancellationReason,
        });
      }

      return 'leave request is approved';
    }
  }

  async getAllLeaveRequestByEmployeeId(
    empId: number,
  ): Promise<CreateLeaveRequestDto[]> {
    const rows =
      await this.leaveRequestRepository.getAllLeaveRequestByEmployeeId(empId);

    return rows.map((r) => ({
      requestNo: r.requestNo,
      employeeId: Number(r.employeeId),
      leaveTypeId: Number(r.leaveTypeId),
      jobRoleId: Number(r.jobRoleId),
      fromDate: new Date(r.fromDate).toISOString().split('T')[0],
      toDate: new Date(r.toDate).toISOString().split('T')[0],
      totalDays: r.totalDays,
      reason: r.reason,
      status: r.status,
      submittedAt: new Date(r.submittedAt).toISOString(),
      cancellationReason: r.cancellationReason,
    }));
  }

  async getAllLeaveRequest(): Promise<CreateLeaveRequestDto[]> {
    const rows = await this.leaveRequestRepository.getAllLeaveRequest();
    return rows.map((r) => ({
      requestNo: r.requestNo,
      employeeId: Number(r.employeeId),
      leaveTypeId: Number(r.leaveTypeId),
      jobRoleId: Number(r.jobRoleId),
      fromDate: new Date(r.fromDate).toISOString().split('T')[0],
      toDate: new Date(r.toDate).toISOString().split('T')[0],
      totalDays: r.totalDays,
      reason: r.reason,
      status: r.status,
      submittedAt: new Date(r.submittedAt).toISOString(),
      cancellationReason: r.cancellationReason,
    }));
  }

  async getCountInPendingStatusInLeaveRequest(): Promise<number> {
    return await this.leaveRequestRepository.getCountInPendingStatus();
  }
  async getDepartmentEmployeeLeaves(
    fromDate: string,
    toDate: string,
  ): Promise<DepartmentLeaveGroup[]> {
    const now = new Date();
    const from =
      fromDate ??
      new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString(
        'en-CA',
      );
    const to =
      toDate ??
      new Date(now.getFullYear(), now.getMonth() + 1, 0).toLocaleDateString(
        'en-CA',
      );

    const rows = await this.leaveRequestRepository.getDepartmentEmployeeLeaves(
      from,
      to,
    );

    const map = new Map<string, DepartmentLeaveGroup>();

    for (const r of rows) {
      const key = String(r.departmentId ?? 'none');

      if (!map.has(key)) {
        map.set(key, {
          departmentId: r.departmentId ? Number(r.departmentId) : null,
          departmentName: r.departmentName,
          totalLeaveDays: 0,
          employees: [],
        });
      }

      const group = map.get(key)!;
      const days = Number(r.totalLeaveDays);

      group.totalLeaveDays += days;
      group.employees.push({
        employeeId: Number(r.employeeId),
        employeeCode: r.employeeCode,
        fullName: r.fullName,
        leaveRequestCount: Number(r.leaveRequestCount),
        totalLeaveDays: days,
      });
    }

    return [...map.values()];
  }

  async getAllLeaveRequestDetails(): Promise<LeaveRequestDetails[]> {
    return await this.leaveRequestRepository.getAllLeaveRequestDetails();
  }
}
