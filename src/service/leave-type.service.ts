import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LeaveType } from '../entity/leave-type.entity.js';
import { LeaveTypeRepository } from '../repository/leave-type.repository.js';
import { Repository } from 'typeorm';
import { CreateLeaveTypeDto } from '../dto/leave-type/create-leave-type.dto.js';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception.js';
import { UpdateLeaveTypeDto } from '../dto/leave-type/update-leave-type.dto.js';
import { plainToInstance } from 'class-transformer';
import { RoleTypeView } from '../repository/interface/role-type-view.interface.js';

@Injectable()
export class LeaveTypeService {
  constructor(
    @InjectRepository(LeaveType)
    private readonly leaveTypeRepo: Repository<LeaveType>,
    private readonly leaveTypeRepository: LeaveTypeRepository,
  ) {}

  async findLeaveTypeByName(leaveTypeName: string): Promise<boolean> {
    const leaveType =
      await this.leaveTypeRepository.leaveTypeFindByName(leaveTypeName);
    if (!leaveType) {
      return false;
    }
    return true;
  }

  async createLeaveType(dto: CreateLeaveTypeDto): Promise<string> {
    const exists = await this.leaveTypeRepo.findOneBy({
      leaveTypeName: dto.leaveTypeName,
    });

    if (exists) {
      throw new CustomAlreadyExistException(
        'leave type already exists',
        '',
        409,
      );
    }

    const leaveType = this.leaveTypeRepo.create(dto);
    await this.leaveTypeRepo.save(leaveType);
    return 'ok';
  }

  async updateLeaveType(id: number, dto: UpdateLeaveTypeDto) {
    const leaveType = await this.leaveTypeRepo.findOneBy({
      id,
    });

    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    if (dto.leaveTypeName !== undefined) {
      const exists = await this.leaveTypeRepo.findOneBy({
        leaveTypeName: dto.leaveTypeName,
      });

      if (exists && exists.id !== id) {
        throw new CustomAlreadyExistException(
          'leave type already exists',
          '',
          409,
        );
      }
      if (dto.requiresApproval !== undefined) {
        leaveType.requiresApproval = dto.requiresApproval;
      }
      if (dto.status !== undefined) {
        leaveType.status = dto.status;
      }

      leaveType.leaveTypeName = dto.leaveTypeName;
    }

    if (dto.description !== undefined) {
      leaveType.description = dto.description;
    }
    leaveType.updatedAt = new Date();
    await this.leaveTypeRepo.save(leaveType);

    return 'ok';
  }

  async deleteLeaveTypeTemporary(id: number): Promise<string> {
    if (!id) {
      throw new NotFoundException('Leave type id not found');
    }
    const leaveType = await this.leaveTypeRepository.leaveTypeFindById(id);
    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }
    leaveType.status = false;
    const saved = await this.leaveTypeRepo.save(leaveType);
    if (saved) {
      return 'deleted';
    }
    return 'not deleted';
  }

  async deleteLeaveTypePermanent(id: number): Promise<string> {
    if (!id) {
      throw new NotFoundException('Leave type id not found');
    }

    const leaveType = await this.leaveTypeRepository.leaveTypeFindById(id);

    if (!leaveType) {
      throw new NotFoundException('Leave type not found');
    }

    const deleted = await this.leaveTypeRepo.delete(id);

    if (deleted.affected && deleted.affected > 0) {
      return 'deleted';
    }

    return 'not deleted';
  }

  async getAllLeaveTypes(): Promise<CreateLeaveTypeDto[]> {
    const leaveTypes = await this.leaveTypeRepository.getAllleaveType();

    return plainToInstance(CreateLeaveTypeDto, leaveTypes, {
      excludeExtraneousValues: true,
    });
  }

  async getLeaveTypeIdAndName(): Promise<RoleTypeView[]> {
    return await this.leaveTypeRepository.getRoleTypeNameAndId();
  }
}
