import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoleLeaveAllocation } from '../entity/role-leave-allocation.entity';
import { Repository } from 'typeorm';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository';
import { JobRoleRepository } from '../repository/job-role.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { CreateRoleLeaveAllocationDto } from '../dto/role-leave-allocation/create-role-leave-allocation.dto';
import { UpdateRoleLeaveAllocationDto } from '../dto/role-leave-allocation/update-role-leave-allocation.dto';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception';
import { RoleLeaveAllocationView } from '../repository/interface/role-leave-allocation-view.interface';
import { CustomIllegalArgumentException } from '../util/exceptions/custom-exceptions/custom-illegal-arg.exception';
import { EmployeeLeaveBalanceService } from './employee-leave-balance.service';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';

@Injectable()
export class LeaveAllocateService {
  constructor(
    @InjectRepository(RoleLeaveAllocation)
    private readonly leaveAllocateRepo: Repository<RoleLeaveAllocation>,
    private readonly leaveAllocateRepository: LeaveAllocateRepository,
    private readonly jobRoleRepository: JobRoleRepository,
    private readonly leaveTypeRepository: LeaveTypeRepository,
    private readonly employeeLeaveBalanceService: EmployeeLeaveBalanceService,
    private readonly employeeJobRoleRepository: EmployeeJobRoleRepository,
  ) {}

  // async createRoleToLeaveAllocate(
  //   dto: CreateRoleLeaveAllocationDto,
  // ): Promise<string> {
  //   if (!dto.jobRoleId || !dto.leaveTypeId) {
  //     throw new NotFoundException('job role or leave type not found');
  //   }
  //   const exsist =
  //     await this.leaveAllocateRepository.findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
  //       dto.jobRoleId,
  //       dto.leaveTypeId,
  //     );
  //   if (exsist.length > 0) {
  //     throw new CustomIllegalArgumentException(
  //       'leave allocation already exists for this role and leave type',
  //     );
  //   } else {
  //     const leaveAllocate = this.leaveAllocateRepo.create({
  //       annualEntitlement: dto.annualEntitlement,
  //       status: dto.status,
  //       jobRole: { id: dto.jobRoleId },
  //       leaveType: { id: dto.leaveTypeId },
  //     });
  //     const employeeIds =
  //       await this.employeeJobRoleRepository.getEmployeeByJobRole(
  //         dto.jobRoleId,
  //       );

  //     for (const employee of employeeIds) {
  //       const updateLeaveBalance =
  //         await this.employeeLeaveBalanceService.createLeaveBalanceWhenAllocateNewLeaveToRole(
  //           employee.employeeId,
  //           dto.leaveTypeId,
  //           dto.annualEntitlement,
  //         );
  //       if (updateLeaveBalance) {
  //         const saved = await this.leaveAllocateRepo.save(leaveAllocate);
  //         if (saved) {
  //           return 'save leave allocate';
  //         } else {
  //           return 'not save leave allocate';
  //         }
  //       } else {
  //         return 'not update leave balance';
  //       }
  //     }
  //     return 'error while processing leave allocation';
  //   }
  // }

  async createRoleToLeaveAllocate(
  dto: CreateRoleLeaveAllocationDto,
): Promise<string> {
  if (!dto.jobRoleId || !dto.leaveTypeId) {
    throw new NotFoundException('job role or leave type not found');
  }

  const exist =
    await this.leaveAllocateRepository.findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
      dto.jobRoleId,
      dto.leaveTypeId,
    );
  if (exist.length > 0) {
    throw new CustomIllegalArgumentException(
      'leave allocation already exists for this role and leave type',
    );
  }


  const leaveAllocate = this.leaveAllocateRepo.create({
    annualEntitlement: dto.annualEntitlement,
    status: dto.status,
    jobRole: { id: dto.jobRoleId },
    leaveType: { id: dto.leaveTypeId },
  });
  await this.leaveAllocateRepo.save(leaveAllocate);


  const employees =
    await this.employeeJobRoleRepository.getEmployeeByJobRole(dto.jobRoleId);

  let createdCount = 0;
  for (const employee of employees) {
    const created =
      await this.employeeLeaveBalanceService.createLeaveBalanceWhenAllocateNewLeaveToRole(
        employee.employeeId,
        dto.leaveTypeId,
        dto.annualEntitlement,
      );
    if (created) createdCount++;
  }

  return `leave allocation saved. leave balance created for ${createdCount} of ${employees.length} employees`;
}
  async updateRoleToLeaveAllocate(
    id: number,
    dto: UpdateRoleLeaveAllocationDto,
  ): Promise<string> {
    const existing = await this.leaveAllocateRepo.findOneBy({ id });
    if (!existing) {
      throw new NotFoundException('leave allocation not found');
    }
    const newJobRoleId = dto.jobRoleId ?? existing.jobRoleId;
    const newLeaveTypeId = dto.leaveTypeId ?? existing.leaveTypeId;

    const duplicate = await this.leaveAllocateRepo.findOneBy({
      jobRoleId: newJobRoleId,
      leaveTypeId: newLeaveTypeId,
    });

    if (duplicate && String(duplicate.id) !== String(id)) {
      throw new CustomAlreadyExistException(
        'leave allocation already exists for this role and leave type',
        '',
        409,
      );
    }
    const exsist =
      await this.leaveAllocateRepository.findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
        newJobRoleId,
        newLeaveTypeId,
      );
    if (exsist.length > 0) {
      throw new CustomIllegalArgumentException(
        'leave allocation already exists for this role and leave type',
      );
    } else {
      await this.leaveAllocateRepo.update({ id }, dto);
      return 'updated leave allocate';
    }
  }

  async deleteLeaveAllocatePermanent(id: number): Promise<string> {
    const existing = await this.leaveAllocateRepo.findOneBy({ id });
    if (!existing) {
      throw new NotFoundException('leave allocation not found');
    }
    const deleted = await this.leaveAllocateRepo.delete(id);
    if (deleted) {
      return ' deleted leave allocate deleted';
    }
    return 'not delete leave allocate deleted';
  }

  async deleteLeaveAllocateTemporary(id: number): Promise<string> {
    const existing = await this.leaveAllocateRepo.findOneBy({ id });
    if (!existing) {
      throw new NotFoundException('leave allocation not found');
    }
    existing.status = false;
    const changeStatus = await this.leaveAllocateRepo.save(existing);
    if (changeStatus) {
      return ' deleted leave allocate deleted';
    }
    return 'not delete leave allocate deleted';
  }

  async getAllLeaveAllocations(): Promise<RoleLeaveAllocationView[]> {
    return await this.leaveAllocateRepository.findAllWithNames();
  }
}
