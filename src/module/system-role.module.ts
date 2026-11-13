import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemRole } from '../entity/system-role.entity';
import { RoleSeeder } from '../entity/seeder/roleSeeder';

@Module({
  imports: [TypeOrmModule.forFeature([SystemRole])],
  exports: [TypeOrmModule],
  providers:[RoleSeeder]
})
export class SystemRoleModule {}
