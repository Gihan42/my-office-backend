import { OnModuleInit,Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemRole } from '../system-role.entity.js';
import { JobRole } from '../job-role.entity.js';
import { RoleName } from '../enum/role.enum.js';
@Injectable()
export class RoleSeeder implements OnModuleInit{
  private readonly logger = new Logger(RoleSeeder.name);

  constructor(
    @InjectRepository(SystemRole)
    private readonly roleRepo: Repository<SystemRole>,
    @InjectRepository(JobRole)
    private readonly jobRoleRepo:Repository<JobRole>
  ) {}

  async onModuleInit() {
    try {
      await this.seed();
    } catch (error) {
      this.logger.warn(
        `Role seed skipped: ${error instanceof Error ? error.message : error}`,
      );
    }
  }
  async seed() {
  for (const roleName of Object.values(RoleName)) {
    // System role
    const systemRoleExists = await this.roleRepo.findOneBy({ roleName });
    if (!systemRoleExists) {
      await this.roleRepo.save(this.roleRepo.create({ roleName }));
     
    }

    // Job role
    const jobRoleExists = await this.jobRoleRepo.findOneBy({ roleName });
    if (!jobRoleExists) {
      await this.jobRoleRepo.save(this.jobRoleRepo.create({ roleName }));
    
    }
  }
}
}