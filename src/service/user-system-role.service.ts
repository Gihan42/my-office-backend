import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSystemRoleRepository } from '../repository/user-system-role.repository.js';
import { UserSystemRole } from '../entity/user-system-role.entity.js';
import { CreateUserSystemRoleDto } from '../dto/user-system-role/create-user-system-role.dto.js';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception.js';

@Injectable()
export class UserSystemRoleService {
  constructor(
    @InjectRepository(UserSystemRole)
    private readonly userSystemRoleRepo: Repository<UserSystemRole>,
    private readonly userSystemRoleRepoSitory: UserSystemRoleRepository,
  ) {}

  async createNewUserSystemRole(
    dto: CreateUserSystemRoleDto,
  ): Promise<boolean> {
    const userSystemRole = this.userSystemRoleRepo.create({
      employee: { id: dto.employeeId },
      systemRole: { id: dto.systemRoleId },
      assignedAt: new Date(dto.assignedAt),
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      status: dto.status ?? true,
    });

    await this.userSystemRoleRepo.save(userSystemRole);
    return true;
  }

  async findSystemRoleIdByName(roleName: string): Promise<number | null> {
    return this.userSystemRoleRepoSitory.findSystemRoleIdByName(roleName);
  }

  async updateUserSystemRole(dto: CreateUserSystemRoleDto): Promise<boolean> {
    const existingRoles =
      await this.userSystemRoleRepoSitory.getUserSystemRolesByEmployeeId(
        dto.employeeId,
      );

    const hasExactActiveRole =
      existingRoles.length === 1 &&
      existingRoles[0].status === true &&
      Number(existingRoles[0].systemRoleId) === Number(dto.systemRoleId);

    if (hasExactActiveRole) {
      return true;
    }

    const parsedAssignedAt =
      dto.assignedAt && !Number.isNaN(Date.parse(dto.assignedAt))
        ? new Date(dto.assignedAt)
        : new Date();

    for (const data of existingRoles) {
      await this.userSystemRoleRepo.delete(data.id);
    }

    const userSystemRole = this.userSystemRoleRepo.create({
      employee: { id: dto.employeeId },
      systemRole: { id: dto.systemRoleId },
      assignedAt: parsedAssignedAt,
      endDate:
        dto.endDate && !Number.isNaN(Date.parse(dto.endDate))
          ? new Date(dto.endDate)
          : undefined,
      status: dto.status ?? true,
    });

    await this.userSystemRoleRepo.save(userSystemRole);
    return true;
  }

  async inactiveUserSystemRole(
    employeeId: number,
    roleId: number,
  ): Promise<boolean> {
    if (!employeeId || !roleId) {
      throw new NotFoundException('employeeid or role id not found');
    }
    const existingUserSystemRole =
      await this.userSystemRoleRepoSitory.getUserSystemRoleByEmployeeIdAndRoleId(
        employeeId,
        roleId,
      );
    for (const data of existingUserSystemRole) {
      data.status = false;
      await this.userSystemRoleRepo.save(data);
    }

    return true;
  }

  async deleteUserSystemRole(
    employeeId: number,
    _roleId?: number,
  ): Promise<boolean> {
    const existingUserSystemRoles =
      await this.userSystemRoleRepoSitory.getUserSystemRolesByEmployeeId(
        employeeId,
      );

    for (const data of existingUserSystemRoles) {
      await this.userSystemRoleRepo.delete(data.id);
    }

    return true;
  }
}
