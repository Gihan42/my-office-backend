import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';
import { EmployeeLeaveBalanceRepository } from '../repository/employee-leave-balance.repository';
import { EmployeeRepository } from '../repository/employee.repository';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';
import { LeaveAllocateRepository } from '../repository/leave-allocate.repository';
import { LeaveTypeRepository } from '../repository/leave-type.repository';

@Injectable()
export class EmployeeLeaveBalanceService implements OnModuleInit {
  private readonly logger = new Logger(EmployeeLeaveBalanceService.name);

  constructor(
    @InjectRepository(EmployeeLeaveBalance)
    private readonly employeeLeaveBalanceRepo: Repository<EmployeeLeaveBalance>,
    private readonly employeeLeaveBalanceRepository: EmployeeLeaveBalanceRepository,
    private readonly employeeRepository: EmployeeRepository,
    private readonly employeeJobRoleRepository: EmployeeJobRoleRepository,
    private readonly leaveAllocateRepository: LeaveAllocateRepository,
    private readonly leaveTypeRepository: LeaveTypeRepository,
  ) {}

  // ─── App startup: fill any missing balances ──────────────────────────────────
  async onModuleInit(): Promise<void> {
    this.logger.log('[Startup] Checking for missing leave balances...');
    const count = await this.allocateLeaveBalancesForCurrentYear();
    this.logger.log(`[Startup] ${count} new leave balance rows inserted.`);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private getCurrentYearInColombo(): number {
    return Number(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
      }).format(new Date()),
    );
  }

  // ─── Cron: Jan 1 every year ──────────────────────────────────────────────────
  // Runs at midnight (Asia/Colombo) on 1st January.
  // 1. Deletes ALL leave balance rows from previous years.
  // 2. Creates fresh rows for every active employee × every active leave type
  //    that is allocated to their current job role.
  @Cron('0 0 1 1 *', { timeZone: 'Asia/Colombo' })
  async updateEmployeeLeaveBalanceYearly(): Promise<void> {
    const year = this.getCurrentYearInColombo();
    this.logger.log(`[Yearly Job] Started for year ${year}`);

    // 1. Get all active employees
    const employees = await this.employeeRepository.getAllActiveEmployee();
    if (!employees.length) {
      this.logger.warn('[Yearly Job] No active employees found. Skipping.');
      return;
    }

    // 2. Get all active leave types
    const leaveTypes = await this.leaveTypeRepository.getAllleaveType();
    if (!leaveTypes.length) {
      this.logger.warn('[Yearly Job] No active leave types found. Skipping.');
      return;
    }

    await this.employeeLeaveBalanceRepo.manager.transaction(async (manager) => {
      // 3. Delete ALL records from previous years
      await manager
        .createQueryBuilder()
        .delete()
        .from(EmployeeLeaveBalance)
        .where('"year" < :year', { year })
        .execute();
      this.logger.log(`[Yearly Job] Deleted old leave balance rows (year < ${year})`);

      // 4. Build new rows
      const newRows: EmployeeLeaveBalance[] = [];

      for (const emp of employees) {
        // Get the employee's current active job role
        const jobRole = await this.employeeJobRoleRepository.findJobRoleByEmpIdAndStatus(
          Number(emp.id),
        );
        if (!jobRole) continue; // employee has no active role → skip

        for (const leaveType of leaveTypes) {
          // Check if this role has an allocation for this leave type
          const allocations =
            await this.leaveAllocateRepository.findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
              Number(jobRole.jobRoleId),
              Number(leaveType.id),
            );
          if (!allocations || !allocations.length) continue; // no allocation → skip

          const alloc = allocations[0];

          newRows.push(
            manager.create(EmployeeLeaveBalance, {
              employeeId: Number(emp.id),
              leaveTypeId: Number(leaveType.id),
              year,
              allocatedDays: Number(alloc.annualEntitlement),
              usedDays: 0,
              remainingDays: Number(alloc.annualEntitlement),
            }),
          );
        }
      }

      // 5. Bulk insert (chunked to avoid query size limits)
      if (newRows.length > 0) {
        await manager.save(EmployeeLeaveBalance, newRows, { chunk: 500 });
        this.logger.log(`[Yearly Job] Created ${newRows.length} leave balance rows for ${year}`);
      } else {
        this.logger.warn('[Yearly Job] No new rows to insert.');
      }
    });
  }

  // ─── On-demand: fill missing balances for the current year ─────────────────
  // Safe to call any time — only inserts rows that don't already exist.
  async allocateLeaveBalancesForCurrentYear(): Promise<number> {
    const year = this.getCurrentYearInColombo();

    const employees = await this.employeeRepository.getAllActiveEmployee();
    const leaveTypes = await this.leaveTypeRepository.getAllleaveType();

    if (!employees.length || !leaveTypes.length) return 0;

    let created = 0;

    await this.employeeLeaveBalanceRepo.manager.transaction(async (manager) => {
      // Load already-existing keys for this year to avoid duplicates
      const existing = await manager.find(EmployeeLeaveBalance, {
        where: { year },
        select: { employeeId: true, leaveTypeId: true },
      });
      const existingKeys = new Set(
        existing.map((e) => `${e.employeeId}-${e.leaveTypeId}`),
      );

      const newRows: EmployeeLeaveBalance[] = [];

      for (const emp of employees) {
        const jobRole = await this.employeeJobRoleRepository.findJobRoleByEmpIdAndStatus(
          Number(emp.id),
        );
        if (!jobRole) continue;

        for (const leaveType of leaveTypes) {
          const key = `${emp.id}-${leaveType.id}`;
          if (existingKeys.has(key)) continue; // already exists → skip

          const allocations =
            await this.leaveAllocateRepository.findRoleLeaveAllocateByRoleIdAndLeaveTypeId(
              Number(jobRole.jobRoleId),
              Number(leaveType.id),
            );
          if (!allocations || !allocations.length) continue;

          const alloc = allocations[0];

          newRows.push(
            manager.create(EmployeeLeaveBalance, {
              employeeId: Number(emp.id),
              leaveTypeId: Number(leaveType.id),
              year,
              allocatedDays: Number(alloc.annualEntitlement),
              usedDays: 0,
              remainingDays: Number(alloc.annualEntitlement),
            }),
          );
        }
      }

      if (newRows.length > 0) {
        await manager.save(EmployeeLeaveBalance, newRows, { chunk: 500 });
      }
      created = newRows.length;
    });

    if (created > 0) {
      this.logger.log(`[Fill] Created ${created} missing leave balance rows for ${year}`);
    }
    return created;
  }
}