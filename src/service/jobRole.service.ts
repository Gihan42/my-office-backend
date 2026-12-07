import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JobRole } from '../entity/job-role.entity.js';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { CreateJobRoleDto } from '../dto/job-role/create-job-role.dto.js';
import { NotFoundException } from '@nestjs/common';
import { type Mapper } from '@automapper/core';
import { InjectMapper } from '@automapper/nestjs';
import { BadRequestException } from '@nestjs/common';
import { JobRoleView } from '../repository/interface/job-role-view.interface.js';

@Injectable()
export class JobRoleService {
  constructor(
    private readonly jobRoleRepository: JobRoleRepository,
    @InjectMapper()
    private readonly mapper: Mapper,
  ) {}

  async findJobRoleByRoleName(
    roleName: string,
  ): Promise<{ id: number; roleName: string }> {
    if (!roleName) {
      throw new BadRequestException('Role name is required');
    }

    const jobRole =
      await this.jobRoleRepository.employeeJobRoleFindByName(roleName);

    if (!jobRole) {
      throw new NotFoundException(`Job role with name ${roleName} not found`);
    }
    return { id: jobRole.id, roleName: jobRole.roleName };
  };
  
  async getRoleIdAndName(): Promise<JobRoleView[]> {
    return await this.jobRoleRepository.getJobRoleNameAndId();
  }

 
}
