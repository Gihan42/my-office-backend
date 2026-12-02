import {
  Injectable,
  Logger,
  OnModuleInit,
  OnApplicationBootstrap,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository';
import { EmployeeRepository } from '../repository/employee.repository';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';
import { EmployeeLeaveBalanceView } from '../repository/interface/employee-leave-balance-view.interface';
import { CreateEmployeeLeaveBalanceDto } from '../dto/employee-leave-balance/create-employee-leave-balance.dto';
@Injectable()
export class EmployeeLeaveBalanceService implements OnApplicationBootstrap {
  private readonly logger = new Logger(EmployeeLeaveBalanceService.name);
  constructor(
    @InjectRepository(EmployeeLeaveBalance)
    private readonly employeeLeaveBalanceRepo: Repository<EmployeeLeaveBalance>,
    private readonly employeeLeaveBalanceRepository: EmployeeLeaveBalanceRepository,
    private readonly employeeRepository: EmployeeRepository,
    private readonly employeeJobRoleRepository: EmployeeJobRoleRepository,
    private readonly leaveAllocateRepository: LeaveAllocateRepository,
    private readonly leaveTypeRepository: LeaveTypeRepository,
    private readonly employeeJobRole: EmployeeJobRoleRepository,
    private readonly roleLeaveAllocationRepository: LeaveAllocateRepository,
  ) {}

  async onApplicationBootstrap() {
    try {
      await this.allocateLeaveBalancesWhenRunAplication();
    } catch (error) {
      this.logger.error('Initial leave balance allocation failed', error);
    }
  }
  async updateLeaveBalanceWhenAllocateNewLeaveToRole(
    employeeId: number,
    leaveTypeId: number,
    totalDays: number,
  ): Promise<boolean> {
    const exisitLeaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        employeeId,
        leaveTypeId,
      );
    if (!exisitLeaveBalance) {
      return false;
    } else {
      exisitLeaveBalance.allocatedDays = totalDays;
      exisitLeaveBalance.updatedAt = new Date();
      exisitLeaveBalance.remainingDays =
        totalDays - exisitLeaveBalance.usedDays;

      await this.employeeLeaveBalanceRepo.save(exisitLeaveBalance);
      return true;
    }
  }

  async updateLeaveBalanceWhenInactiveAllocateNewLeaveToRole(
    employeeId: number,
    leaveTypeId: number,
  ): Promise<boolean> {
    const exisitLeaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        employeeId,
        leaveTypeId,
      );
    if (!exisitLeaveBalance) {
      return false;
    } else {
      exisitLeaveBalance.status = false;
      await this.employeeLeaveBalanceRepo.save(exisitLeaveBalance);
      return true;
    }
  }

  async deleteLeaveBalanceWhenInactiveAllocateNewLeaveToRole(
    employeeId: number,
    leaveTypeId: number,
  ): Promise<boolean> {
    const exisitLeaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        employeeId,
        leaveTypeId,
      );
    if (!exisitLeaveBalance) {
      return false;
    } else {
      await this.employeeLeaveBalanceRepo.delete(exisitLeaveBalance.id);
      return true;
    }
  }

  async createLeaveBalanceWhenAllocateNewLeaveToRole(
    employeeId: number,
    leaveTypeId: number,
    totalDays: number,
  ): Promise<boolean> {
    const exisitLeaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        employeeId,
        leaveTypeId,
      );
    if (!exisitLeaveBalance) {
      const year = new Date().getFullYear();
      const allocatedDays = totalDays;
      const usedDays = 0;

      const leaveBalanceObj = {
        employeeId: employeeId,
        leaveTypeId: leaveTypeId,
        year,
        allocatedDays,
        usedDays,
        remainingDays: allocatedDays - usedDays,
      };
      const autoCreateLeaveBalance =
        this.employeeLeaveBalanceRepo.create(leaveBalanceObj);
      await this.employeeLeaveBalanceRepo.save(autoCreateLeaveBalance);
      return true;
    } else {
      return false;
    }
  }

  async allocateLeaveBalancesWhenRunAplication() {
    //console.log('api is work');
    const balance =
      await this.employeeLeaveBalanceRepository.getAllEmployeeLeaveBalance();
    if (balance.length === 0) {
      // console.log('table is empty');
      const allLeaveAllocationToRole =
        await this.leaveAllocateRepository.getAllActiveLeaveAllocation();
      for (const leaveAllocation of allLeaveAllocationToRole) {
        //console.log(leaveAllocation);
        const jobRole = await this.employeeJobRole.findByJobRoleInId(
          leaveAllocation.jobRoleId,
        );
        //console.log('jobRole=', jobRole);
        const employeeIds: number[] = [];

        for (const jobrole of jobRole) {
          employeeIds.push(jobrole.employeeId);
        }
        const year = new Date().getFullYear();
        const allocatedDays = leaveAllocation.annualEntitlement;
        const usedDays = 0;

        const leaveBalanceObj = {
          employeeId: Number(employeeIds[0]),
          leaveTypeId: Number(leaveAllocation.leaveTypeId),
          year,
          allocatedDays,
          usedDays,
          remainingDays: allocatedDays - usedDays,
        };

        //console.log('leaveBalanceObj=', leaveBalanceObj);

        const autoCreateLeaveBalance =
          this.employeeLeaveBalanceRepo.create(leaveBalanceObj);
        await this.employeeLeaveBalanceRepo.save(autoCreateLeaveBalance);
      }
    }
  }

  @Cron('0 0 31 12 *', { timeZone: 'Asia/Colombo' })
  async renewLeaveBlance() {
    const balance =
      await this.employeeLeaveBalanceRepository.getAllEmployeeLeaveBalance();
    if (balance.length !== 0) {
      const deleted =
        await this.employeeLeaveBalanceRepository.deleteAllLeaveBalances();
      this.logger.log(`renew leave balance`);
      //console.log('table is empty');
      const allLeaveAllocationToRole =
        await this.leaveAllocateRepository.getAllActiveLeaveAllocation();
      for (const leaveAllocation of allLeaveAllocationToRole) {
        //console.log(leaveAllocation);
        const jobRole = await this.employeeJobRole.findByJobRoleInId(
          leaveAllocation.jobRoleId,
        );
        //console.log('jobRole=', jobRole);
        const employeeIds: number[] = [];

        for (const jobrole of jobRole) {
          employeeIds.push(jobrole.employeeId);
        }
        const year = new Date().getFullYear();
        const allocatedDays = leaveAllocation.annualEntitlement;
        const usedDays = 0;

        const leaveBalanceObj = {
          employeeId: Number(employeeIds[0]),
          leaveTypeId: Number(leaveAllocation.leaveTypeId),
          year,
          allocatedDays,
          usedDays,
          remainingDays: allocatedDays - usedDays,
        };

        //console.log('leaveBalanceObj=', leaveBalanceObj);

        const autoCreateLeaveBalance =
          this.employeeLeaveBalanceRepo.create(leaveBalanceObj);
        await this.employeeLeaveBalanceRepo.save(autoCreateLeaveBalance);
      }
    }
  }

  async createLeaveBlanceWhenAllocateLeave(empId: number, leaveTypeId: number) {
    const exist =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceWhereEmpIdAndLeaveTypeId(
        empId,
        leaveTypeId,
      );
    console.log(exist);
  }

  async getLeaveBalancesByEmployeeId(
    employeeId: number,
  ): Promise<EmployeeLeaveBalanceView[]> {
    return this.employeeLeaveBalanceRepository.findLeaveBalancesByEmployeeId(
      employeeId,
    );
  }

  async deleteLeaveBalanceInEmployeeId(id: number): Promise<boolean> {
    if (!id) {
      throw new NotFoundException('id is not found');
    }
    const leaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceByEmployeeId(
        id,
      );
    for (const data of leaveBalance) {
      const leaveBalance =
        await this.employeeLeaveBalanceRepository.findLeaveBalanceById(data.id);
      if (!leaveBalance) {
        return false;
      }
      await this.employeeLeaveBalanceRepo.delete(leaveBalance.id);
    }
    return true;
  }

  async inactiveLeaveBalanceInEmployeeId(id: number): Promise<boolean> {
    if (!id) {
      throw new NotFoundException('id is not found');
    }
    const leaveBalance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceByEmployeeId(
        id,
      );    
    for (const data of leaveBalance) {
      const leaveBalance =
        await this.employeeLeaveBalanceRepository.findLeaveBalanceById(data.id);
      if (!leaveBalance) {
        throw new NotFoundException('leave balance not found')
      }
      leaveBalance.status = false;
      await this.employeeLeaveBalanceRepo.save(leaveBalance);
    }
    return true;
  }

  async createLeaveBalanceWhenRegisterEmployee(
    employeeId: number,
    roleId: number,
  ): Promise<boolean> {
    if (!employeeId) {
      throw new NotFoundException('employee id not found');
    }
    if (!roleId) {
      throw new NotFoundException('role id not found');
    }

    const leaveAllocationByRole =
      await this.roleLeaveAllocationRepository.getAllLeaveAllocateByRoleId(
        roleId,
      );

    const year = new Date().getFullYear();

    const balances = leaveAllocationByRole.map((data) =>
      this.employeeLeaveBalanceRepo.create({
        employeeId,
        leaveTypeId: data.leaveTypeId,
        year,
        allocatedDays: data.annualEntitlement ?? 0,
        usedDays: 0,
        remainingDays: data.annualEntitlement ?? 0,
      }),
    );

    await this.employeeLeaveBalanceRepo.save(balances);

    return true;
  };


  async updateLeaveBalanceWhenRegisterEmployee(
    employeeId: number,
    roleId: number,
  ): Promise<boolean> {
    console.log('awa')
    if (!employeeId) {
      throw new NotFoundException('employee id not found');
    }
    if (!roleId) {
      throw new NotFoundException('role id not found');
    }  
    const balance =
      await this.employeeLeaveBalanceRepository.getAllLeaveBalanceByEmployeeId(employeeId);

      for(const bal of balance){
            await this.employeeLeaveBalanceRepo.delete(bal.id)
      };

    
    const leaveAllocationByRole =
      await this.roleLeaveAllocationRepository.getAllLeaveAllocateByRoleId(
        roleId,
      );

    const year = new Date().getFullYear();

    const balances = leaveAllocationByRole.map((data) =>
      this.employeeLeaveBalanceRepo.create({
        employeeId,
        leaveTypeId: data.leaveTypeId,
        year,
        allocatedDays: data.annualEntitlement ?? 0,
        usedDays: 0,
        remainingDays: data.annualEntitlement ?? 0,
      }),
    );

    await this.employeeLeaveBalanceRepo.save(balances);

    return true;
  }
}
