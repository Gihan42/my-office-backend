import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EmployeeRepository } from '../repository/employee.repository';
import { CreateEmployeeDto } from '../dto/employee/create-employee.dto';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception';
import { Employee } from '../entity/employee.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JobRoleService } from './jobRole.service';
import { RoleName } from '../entity/enum/role.enum';
import { EmployeeJobRoleService } from './employee-job-role.service';
import { CreateEmployeeJobRoleDto } from '../dto/employee-job-role/create-employee-job-role.dto';
import { LoginResponse } from '../util/response/login.response';
import { JwtUtil } from '../util/jwt.util';
import { AuthenticationRequestDTO } from '../dto/authentication-request/crete-authentication.dto';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    private readonly employeeRepository: EmployeeRepository,
    private readonly jobRoleService: JobRoleService,
    private readonly employeeJobRoleService: EmployeeJobRoleService,
    private readonly jwttil: JwtUtil,
  ) {}

  async findEmployeeByEmail(email: string): Promise<boolean> {
    const employee = await this.employeeRepository.employeeFindByEmail(email);
    return employee !== null;
  }

  async registereEmployee(
    employeeDto: CreateEmployeeDto,
  ): Promise<LoginResponse> {
    const defaultPassword = employeeDto.email.split('@')[0];
    if (employeeDto.password === '' || employeeDto.password === null) {
      employeeDto.password = defaultPassword;
    }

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
      jobRoleId: role.id,
      startDate: new Date().toISOString(),
    };
    await this.employeeJobRoleService.createEmployeeJobRole(employeJobRoleDto);

    const accessToken = this.jwttil.generateAccessToken(
      { employeeId: savedEmployee.email },
      role.roleName,
    );

    const refreshToken = this.jwttil.generateRefreshToken(
      { employeeId: savedEmployee.email },
      role.roleName,
    );
    const response: LoginResponse = {
      token: accessToken,
      refreshToken: refreshToken,
      email: savedEmployee.email,
      role: role.roleName,
    };
    return response;
  }

  async loginUser(dto: AuthenticationRequestDTO): Promise<LoginResponse> {
    if (!dto.email) {
      throw new UnauthorizedException('User has no email assigned');
    }
    if (!dto.password) {
      throw new UnauthorizedException('User has no email password');
    }

    const savedEmployee = await this.employeeRepository.employeeFindByEmail(
      dto.email,
    );

    if (!savedEmployee) {
      throw new UnauthorizedException('Invalid user credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      savedEmployee.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid user credentials');
    }

    const role = await this.employeeJobRoleService.findJobRoleByEmployeeId(
      savedEmployee.id,
    );

    const accessToken = this.jwttil.generateAccessToken(
      { employeeId: savedEmployee.email },
      role.roleName,
    );

    const refreshToken = this.jwttil.generateRefreshToken(
      { employeeId: savedEmployee.email },
      role.roleName,
    );

    const response: LoginResponse = {
      token: accessToken,
      refreshToken: refreshToken,
      email: savedEmployee.email,
      role: role.roleName,
    };
    return response;
  }

  async findUserByEmailForVerifyAccount(email: string): Promise<boolean> {
    const user = await this.employeeRepository.employeeFindByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found with this email');
    }
    return !!user.googleAccount;
  }

  async changePassword(email: string, newPassword: string): Promise<string> {
    const existingEmployeeByEmail =
      await this.employeeRepository.employeeFindByEmail(email);
    if (!existingEmployeeByEmail) {
      throw new NotFoundException('cannot find employee by email');
    }
    // const existingEmployeeById = await this.employeeRepository.employeeFindById(
    //   existingEmployeeByEmail.id,
    // );

    if (!newPassword || newPassword.trim() === '') {
      throw new BadRequestException('new password is empty');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    existingEmployeeByEmail.password = hashedPassword;
    await this.employeeRepo.save(existingEmployeeByEmail);
    return 'Password changed successfully';
  }
}
