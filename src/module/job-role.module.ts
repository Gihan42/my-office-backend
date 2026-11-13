import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRole } from '../entity/job-role.entity';
import { JobRoleRepository } from '../repository/job-role.repository';
import { RoleSeeder } from '../entity/seeder/roleSeeder';
import { JobRoleService } from '../service/jobRole.service';
@Module({
  imports: [TypeOrmModule.forFeature([JobRole])],
  exports: [TypeOrmModule,JobRoleService],
  providers:[JobRoleRepository,JobRoleService]
})
export class JobRoleModule {}
