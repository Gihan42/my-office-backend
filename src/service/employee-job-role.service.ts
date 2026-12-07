import { Injectable, NotFoundException } from '@nestjs/common';
import { JobRole } from '../entity/job-role.entity.js';
import { EmployeeJobRole } from '../entity/employee-job-role.entity.js';
import { Repository } from 'typeorm';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { EmployeeJobRoleRepository } from '../repository/employee-job-role-repository.js';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateEmployeeJobRoleDto } from '../dto/employee-job-role/create-employee-job-role.dto.js';
import { EmployeeByRole } from '../repository/interface/employee-by-role.interface.js';
import { RoleName } from '../entity/enum/role.enum.js';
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

  async findCurrentJobRoleIdByEmployeeId(
    empId: number,
  ): Promise<number | null> {
    if (!empId) {
      return null;
    }

    const activeRole =
      await this.employeeJobRoleRepository.findJobRoleByEmpIdAndStatus(empId);
    if (activeRole?.jobRoleId != null) {
      return Number(activeRole.jobRoleId);
    }

    const roles =
      await this.employeeJobRoleRepository.findJobRoleByEmpId(empId);
    if (roles && roles.length > 0 && roles[0].jobRoleId != null) {
      return Number(roles[0].jobRoleId);
    }

    return null;
  }

  async getEmployeesByJobRoles(): Promise<EmployeeByRole[]> {
    const jobRoles = await this.jobRoleRepository.getJobRoleNameAndId();
    if (!jobRoles || jobRoles.length === 0) {
      throw new NotFoundException('Job roles not found');
    }

    const allowedRoles: string[] = [
      RoleName.MANAGER,
      RoleName.TECHLEAD,
      RoleName.DEVELOPER,
      RoleName.DESIGNER,
      RoleName.TESTER,
      RoleName.PROJECT_MANAGER,
      RoleName.ARCHITECTURE,
    ];

    const jobRoleIds = jobRoles
      .filter((jr) => allowedRoles.includes(jr.jobRole))
      .map((jr) => Number(jr.id));

    if (jobRoleIds.length === 0) {
      return [];
    }

    return this.employeeJobRoleRepository.getEmployeesByJobRoles(jobRoleIds);
  }

  async deleteJobRoleInEmployeeId(id: number): Promise<number> {
    if (!id) {
      throw new NotFoundException('employee id is not found');
    }

    const employeeJobRoles =
      await this.employeeJobRoleRepository.findJobRoleByEmpId(id);

    if (!employeeJobRoles || employeeJobRoles.length === 0) {
      return 0;
    }

    const roleId = Number(employeeJobRoles[0].jobRoleId);

    for (const jobRole of employeeJobRoles) {
      await this.employeeJobRoleRepo.delete(jobRole.id);
    }

    return roleId;
  }

  async inactiveJobRoleInEmployeeId(id: number): Promise<number> {
    if (!id) {
      throw new NotFoundException('employee id is not found');
    }
    const employeJobRole =
      await this.employeeJobRoleRepository.findJobRoleByEmpId(id);
    if (!employeJobRole || employeJobRole.length === 0) {
      return 0;
    }
    for (const data of employeJobRole) {
      data.currentRole = false;
      data.updatedAt = new Date();
    }
    const inactive = await this.employeeJobRoleRepo.save(employeJobRole);
    return Number(inactive[0]?.jobRoleId ?? 0);
  }

  async updateEmployeeJobRoleWhenCreateEmployee(
    employeeJobRoleDto: CreateEmployeeJobRoleDto,
  ): Promise<boolean> {
    //delete exsisting employee job role
    const employeJobRole =
      await this.employeeJobRoleRepository.findJobRoleByEmpId(
        employeeJobRoleDto.employeeId,
      );

    for (const data of employeJobRole) {
      await this.employeeJobRoleRepo.delete(data.id);
    }
    const employeeJobRole = this.employeeJobRoleRepo.create({
      ...employeeJobRoleDto,
    });
    await this.employeeJobRoleRepo.save(employeeJobRole);
    return true;
  }
}
