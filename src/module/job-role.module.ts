import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRole } from '../entity/job-role.entity.js';
import { JobRoleRepository } from '../repository/job-role.repository.js';
import { RoleSeeder } from '../entity/seeder/roleSeeder.js';
import { JobRoleService } from '../service/jobRole.service.js';
import {JobRoleController} from '../controller/job-role.controller.js';
import { JwtUtil } from '../util/jwt.util.js';

@Module({
  imports: [TypeOrmModule.forFeature([JobRole])],
  exports: [TypeOrmModule,JobRoleService],
  providers:[JobRoleRepository,JobRoleService,JwtUtil],
  controllers:[JobRoleController]
})
export class JobRoleModule {}
