import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../entity/employee.entity';
import {EmployeeRepository} from '../repository/employee.repository'
import {EmployeeService} from '../service/employee.service'
import {EmployeeController} from '../controller/employee.controller'
import {JobRoleRepository} from '../repository/job-role.repository'
import { JobRole } from '../entity/job-role.entity';
import { JobRoleModule, } from '../module/job-role.module';
import { EmployeeJobRoleModule } from './employee-job-role.module';
import { JwtUtil } from '../util/jwt.util';
import {FirebaseAdminService} from '../firebase/firebase-admin.service'
import { DepartmentRepository } from '../repository/department.repository';
import { UserCredentionalService } from '../service/user-credentional.service';
import { UserCredentionalModule } from './user-credential.module';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity';
import { EmployeeLeaveBalanceModule } from './employee-leave-balance.module';
import {UserSystemRoleService} from '../service/user-system-role.service';
import { UserSystemRoleModule } from './user-system-role.module';

@Module({
  imports: [TypeOrmModule.forFeature([Employee]),JobRoleModule,EmployeeJobRoleModule, UserCredentionalModule,EmployeeLeaveBalanceModule,UserSystemRoleModule],
  exports: [TypeOrmModule],
  controllers: [EmployeeController],
  providers:[EmployeeRepository,EmployeeService,JwtUtil,FirebaseAdminService,DepartmentRepository]
})
export class EmployeeModule {}