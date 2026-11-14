import { Injectable, NotFoundException } from '@nestjs/common';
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
    private readonly jobRoleRepository: JobRoleRepository,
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

  async findJobRoleByEmployeeId(
    empId: number,
  ): Promise<{ id: number; roleName: string }> {
    if (!empId) {
      throw new NotFoundException('not asigned empId');
    }
    
    const employeeJobRole =
      await this.employeeJobRoleRepository.findJobRoleByEmpId(empId);

    if (!employeeJobRole) {
      throw new NotFoundException('not fount emmployee has job role');
    }
    const jobRole = await this.jobRoleRepository.employeeJobRoleFindById(
      employeeJobRole[0].jobRoleId,
    );
    if (!jobRole) {
      throw new NotFoundException('Job role not found');
    }

    return { id: employeeJobRole.employeeId, roleName: jobRole[0].roleName };
  }
}
