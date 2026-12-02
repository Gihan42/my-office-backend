import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSystemRoleRepository } from '../repository/user-system-role.repository';
import { UserSystemRole } from '../entity/user-system-role.entity';
import { CreateUserSystemRoleDto } from '../dto/user-system-role/create-user-system-role.dto';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception';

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
      revokedAt: dto.revokedAt ? new Date(dto.revokedAt) : undefined,
      status: dto.status ?? true,
    });

    await this.userSystemRoleRepo.save(userSystemRole);
    return true;
  }

  async updateUserSystemRole(dto: CreateUserSystemRoleDto): Promise<boolean> {
    const existingUserSystemRole =
      await this.userSystemRoleRepoSitory.getUserSystemRoleByEmployeeIdAndRoleId(
        dto.employeeId,
        dto.systemRoleId,
      );

    if (existingUserSystemRole.length > 0) {
      throw new Error('User system role already exists');
    }

    const assignedAt = existingUserSystemRole[0].assignedAt;

    for (const data of existingUserSystemRole) {
      this.userSystemRoleRepo.delete(data.id);
    }
    const userSystemRole = this.userSystemRoleRepo.create({
      employee: { id: dto.employeeId },
      systemRole: { id: dto.systemRoleId },
      assignedAt: assignedAt,
      revokedAt: dto.revokedAt ? new Date(dto.revokedAt) : undefined,
      status: dto.status ?? true,
    });

    await this.userSystemRoleRepo.save(userSystemRole);
    return true;
  }

  async inactiveUserSystemRole(
    employeeId: number,
    roleId: number,
  ): Promise<boolean> {
    if(!employeeId || !roleId){
        throw new NotFoundException("employeeid or role id not found")
    }
    const existingUserSystemRole =
      await this.userSystemRoleRepoSitory.getUserSystemRoleByEmployeeIdAndRoleId(
        employeeId,
        roleId,
      );
    for (const data of existingUserSystemRole) {
      data.status = false;
      this.userSystemRoleRepo.save(data);
    }

    return true;
  }

  async deleteUserSystemRole(
    employeeId: number,
    roleId: number,
  ): Promise<boolean> {
    const existingUserSystemRole =
      await this.userSystemRoleRepoSitory.getUserSystemRoleByEmployeeIdAndRoleId(
        employeeId,
        roleId,
      );

    if (existingUserSystemRole.length > 0) {
      throw new Error('User system role already exists');
    }

    for (const data of existingUserSystemRole) {
      this.userSystemRoleRepo.delete(data.id);
    }

    return true;
  }
}
