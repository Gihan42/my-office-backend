import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserSystemRole } from '../entity/user-system-role.entity.js';
import { UserSystemRoleRepository } from '../repository/user-system-role.repository.js';
import { UserSystemRoleService } from '../service/user-system-role.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserSystemRole])],
  exports: [TypeOrmModule,UserSystemRoleRepository,UserSystemRoleService],
  providers:[UserSystemRoleRepository,UserSystemRoleService]
})
export class UserSystemRoleModule {}
