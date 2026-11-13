import { Injectable } from '@nestjs/common';
import { JobRole } from '../entity/job-role.entity';
import { EmployeeJobRole } from '../entity/employee-job-role.entity';
import { Repository } from 'typeorm';
import { JobRoleRepository } from '../repository/job-role.repository';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateEmployeeJobRoleDto } from '../dto/employee-job-role/create-employee-job-role.dto';

@Injectable()
export class EmployeeJobRoleService {
  constructor(
    @InjectRepository(EmployeeJobRole)
    private readonly employeeJobRoleRepo: Repository<EmployeeJobRole>,
    private readonly employeeJobRoleRepository: EmployeeJobRoleRepository,
  ) {}

  async createEmployeeJobRole(
    employeeJobRoleDto: CreateEmployeeJobRoleDto,
  ): Promise<boolean> {
    const employeeJobRole = this.employeeJobRoleRepo.create({
      ...employeeJobRoleDto,
    });
    await this.employeeJobRoleRepo.save(employeeJobRole);
    return true;
  }
}
