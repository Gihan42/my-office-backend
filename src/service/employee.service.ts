import { Injectable } from '@nestjs/common';
import { EmployeeRepository } from '../repository/employee.repository';
import { CreateEmployeeDto } from '../dto/employee/create-employee.dto';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception';
import { Employee } from '../entity/employee.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JobRoleRepository } from '../repository/job-role.repository';
import { JobRole } from '../entity/job-role.entity';
import { JobRoleService } from './jobRole.service';
import { RoleName } from '../entity/enum/role.enum';
import { EmployeeJobRoleService } from './employee-job-role.service';
import { CreateEmployeeJobRoleDto } from '../dto/employee-job-role/create-employee-job-role.dto';
@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    private readonly employeeRepository: EmployeeRepository,
    private readonly jobRoleService: JobRoleService,
    private readonly employeeJobRole: EmployeeJobRoleService,
  ) {}

  async findEmployeeByEmail(email: string): Promise<boolean> {
    const rows = await this.employeeRepository.employeeFindByEmail(email);
    return rows.length > 0;
  }

  async registereEmployee(employeeDto: CreateEmployeeDto): Promise<string> {
    if ((await this.findEmployeeByEmail(employeeDto.email)) == true) {
      throw new CustomAlreadyExistException(
        'employee already register by this email',
        '',
        409,
      );
    }
    const employee = this.employeeRepo.create({
      ...employeeDto,
      joinDate: new Date(employeeDto.joinDate),
      password: await bcrypt.hash(employeeDto.password, 10),
    });
    const role = await this.jobRoleService.findJobRoleByRoleName(
      RoleName.EMPLOYEE,
    );
    const savedEmployee = await this.employeeRepo.save(employee);
    const employeJobRoleDto: CreateEmployeeJobRoleDto = {
      employeeId: savedEmployee.id,
      jobRoleId:role.id,
      startDate:new Date().toISOString(),
    };
    await this.employeeJobRole.createEmployeeJobRole(employeJobRoleDto)
    
    return 'created';
  }
}
