import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../department.entity';

@Injectable()
export class DepartmentSeeder implements OnModuleInit {
  private readonly logger = new Logger(DepartmentSeeder.name);

  constructor(
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const exists = await this.departmentRepo.findOneBy({ id: 1 });

    if (!exists) {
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