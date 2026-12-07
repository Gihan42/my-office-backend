import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../entity/employee.entity.js';
import {EmployeeRepository} from '../repository/employee.repository.js'
import {EmployeeService} from '../service/employee.service.js'
import {EmployeeController} from '../controller/employee.controller.js'
import {JobRoleRepository} from '../repository/job-role.repository.js'
import { JobRole } from '../entity/job-role.entity.js';
import { JobRoleModule, } from '../module/job-role.module.js';
import { EmployeeJobRoleModule } from './employee-job-role.module.js';
import { JwtUtil } from '../util/jwt.util.js';
import {FirebaseAdminService} from '../firebase/firebase-admin.service.js'
import { DepartmentRepository } from '../repository/department.repository.js';
import { UserCredentionalService } from '../service/user-credentional.service.js';
import { UserCredentionalModule } from './user-credential.module.js';
import { EmployeeLeaveBalance } from '../entity/employee-leave-balance.entity.js';
import { EmployeeLeaveBalanceModule } from './employee-leave-balance.module.js';
import {UserSystemRoleService} from '../service/user-system-role.service.js';
import { UserSystemRoleModule } from './user-system-role.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Employee]),JobRoleModule,EmployeeJobRoleModule, UserCredentionalModule,EmployeeLeaveBalanceModule,UserSystemRoleModule],
  exports: [TypeOrmModule],
  controllers: [EmployeeController],
  providers:[EmployeeRepository,EmployeeService,JwtUtil,FirebaseAdminService,DepartmentRepository]
})
export class EmployeeModule {}