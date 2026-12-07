import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../department.entity.js';

@Injectable()
export class DepartmentSeeder implements OnModuleInit {
  private readonly logger = new Logger(DepartmentSeeder.name);

  constructor(
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
  ) {}

  async onModuleInit() {
    try {
      await this.seed();
    } catch (error) {
      this.logger.warn(
        `Department seed skipped: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  async seed() {
    const existsById = await this.departmentRepo.findOneBy({ id: 1 });
    const existsByName = await this.departmentRepo.findOneBy({
      departmentName: 'office',
    });

    if (!existsById && !existsByName) {
      await this.departmentRepo.save(
        this.departmentRepo.create({
          id: 1,
          departmentName: 'office',
        }),
      );
      this.logger.log('Department created: office');
    }
  }
}