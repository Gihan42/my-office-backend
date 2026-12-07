import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemRole } from '../entity/system-role.entity.js';
import { RoleSeeder } from '../entity/seeder/roleSeeder.js';
import { JobRole } from '../entity/job-role.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([SystemRole,JobRole])],
  exports: [TypeOrmModule],
  providers:[RoleSeeder,JobRole]
})
export class SystemRoleModule {}
