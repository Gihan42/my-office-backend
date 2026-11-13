import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSystemRole } from '../entity/user-system-role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserSystemRole])],
  exports: [TypeOrmModule],
})
export class UserSystemRoleModule {}
