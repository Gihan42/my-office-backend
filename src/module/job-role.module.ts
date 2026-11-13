import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRole } from '../entity/job-role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([JobRole])],
  exports: [TypeOrmModule],
})
export class JobRoleModule {}
