import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Department } from '../entity/department.entity.js';
import { DepartmentRepository } from '../repository/department.repository.js';
import { CreateDepartmentDto } from '../dto/department/create-department.dto.js';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception.js';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateDepartmentDto } from '../dto/department/update-department.dto.js';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
    private readonly departmentRepository: DepartmentRepository,
  ) {}

  async createDepartment(dto: CreateDepartmentDto): Promise<string> {
    const exsist = await this.departmentRepository.findDepartmentByName(
      dto.departmentName,
    );
    if (exsist) {
      throw new CustomAlreadyExistException('', 'department is already exist');
    }
    dto.status = true;
    const create = this.departmentRepo.create(dto);
    await this.departmentRepo.save(create);
    return 'department create successfully';
  }

  async updateDepartment(
    id: number,
    dto: UpdateDepartmentDto,
  ): Promise<string> {
    const existing = await this.departmentRepository.findDepartmentById(id);
    if (!existing) {
      throw new NotFoundException('department not found');
    }

    if (dto.departmentName && dto.departmentName !== existing.departmentName) {
      const duplicate = await this.departmentRepository.findDepartmentByName(
        dto.departmentName,
      );
      if (duplicate && String(duplicate.id) !== String(id)) {
        throw new ConflictException('department name already exists');
      }
    }
    await this.departmentRepo.update({ id }, dto);

    return 'department updated';
  }

  async deactivateDepartment(id: number): Promise<string> {
    const existing = await this.departmentRepository.findDepartmentById(id);
    if (!existing) {
      throw new NotFoundException('department not found');
    } else {
      existing.status = false;
      const saved = await this.departmentRepo.save(existing);
      if (saved) {
        return 'deleted';
      }
      return 'not deleted';
    }
  }

  async deleteDepartment(id: number): Promise<string> {
    const existing = await this.departmentRepository.findDepartmentById(id);
    if (!existing) {
      throw new NotFoundException('department not found');
    }

    await this.departmentRepo.delete(existing.id);
    return 'department deleted';
  }

  async getAllDepartment(): Promise<CreateDepartmentDto[]> {
    const departments = await this.departmentRepository.getAllDepartment();
    return plainToInstance(CreateDepartmentDto, departments, {
      excludeExtraneousValues: true,
    });
  }


}
