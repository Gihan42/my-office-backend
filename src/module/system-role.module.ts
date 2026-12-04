import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemRole } from '../entity/system-role.entity';
import { RoleSeeder } from '../entity/seeder/roleSeeder';
import { JobRole } from '../entity/job-role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SystemRole,JobRole])],
  exports: [TypeOrmModule],
  providers:[RoleSeeder,JobRole]
})
export class SystemRoleModule {}
