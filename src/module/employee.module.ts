import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../entity/employee.entity';
import {EmployeeRepository} from '../repository/employee.repository'
import {EmployeeService} from '../service/employee.service'
import {EmployeeController} from '../controller/employee.controller'

@Module({
  imports: [TypeOrmModule.forFeature([Employee])],
  exports: [TypeOrmModule],
  controllers: [EmployeeController],
  providers:[EmployeeRepository,EmployeeService]
})
export class EmployeeModule {}
