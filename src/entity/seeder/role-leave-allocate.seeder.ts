import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { JobRole } from '../job-role.entity.js';
import { LeaveType } from '../leave-type.entity.js';
import { RoleLeaveAllocation } from '../role-leave-allocation.entity.js';
import { RoleName } from '../enum/role.enum.js';

@Injectable()
export class RoleLeaveAllocateSeeder implements OnModuleInit {
  private readonly logger = new Logger(RoleLeaveAllocateSeeder.name);

  constructor(
    @InjectRepository(RoleLeaveAllocation)
    private readonly leaveAllocateRepo: Repository<RoleLeaveAllocation>,
    @InjectRepository(LeaveType)
    private readonly leaveTypeRepo: Repository<LeaveType>,
    @InjectRepository(JobRole)
    private readonly jobRoleRepo: Repository<JobRole>,
  ) {}

  async onModuleInit() {
    try {
      await this.seed();
    } catch (error) {
      this.logger.warn(
        `Role leave allocation seed skipped: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  async seed(): Promise<void> {
  
    const employeeJobRole = await this.jobRoleRepo.findOneBy({
      roleName: RoleName.EMPLOYEE,
    });

    if (!employeeJobRole) {
      this.logger.warn('EMPLOYEE job role not found. Run the job role seeder first.');
      return;
    }

    const leaveTypes = await this.leaveTypeRepo.find({ where: { status: true } });

    let created = 0;
    for (const leaveType of leaveTypes) {
      const exists = await this.leaveAllocateRepo.existsBy({
        jobRoleId: employeeJobRole.id,
        leaveTypeId: leaveType.id,
      });
      if (exists) continue; 

      await this.leaveAllocateRepo.save(
        this.leaveAllocateRepo.create({
          jobRoleId: employeeJobRole.id,
          leaveTypeId: leaveType.id,
          annualEntitlement: 0,
          status: true,
        }),
      );
      created++;
    }

    this.logger.log(`Role leave allocations seeded. Created: ${created}`);
  }
}