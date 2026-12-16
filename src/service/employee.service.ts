import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EmployeeRepository } from '../repository/employee.repository.js';
import { CreateEmployeeDto } from '../dto/employee/create-employee.dto.js';
import { CustomAlreadyExistException } from '../util/exceptions/custom-exceptions/custom-already-exist.exception.js';
import { Employee } from '../entity/employee.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JobRoleService } from './jobRole.service.js';
import { RoleName } from '../entity/enum/role.enum.js';
import { EmployeeJobRoleService } from './employee-job-role.service.js';
import { CreateEmployeeJobRoleDto } from '../dto/employee-job-role/create-employee-job-role.dto.js';
import { LoginResponse } from '../util/response/login.response.js';
import { JwtUtil } from '../util/jwt.util.js';
import { AuthenticationRequestDTO } from '../dto/authentication-request/crete-authentication.dto.js';
import { UnauthorizedException } from '@nestjs/common';
import { FirebaseAdminService } from '../firebase/firebase-admin.service.js';
import { DepartmentRepository } from '../repository/department.repository.js';
import { UserCredentionalService } from './user-credentional.service.js';
import { EmployeeLeaveBalanceService } from './employee-leave-balance.service.js';
import { UpdateEmployeeDto } from '../dto/employee/update-employee.dto.js';
import { CustomIllegalArgumentException } from '../util/exceptions/custom-exceptions/custom-illegal-arg.exception.js';
import { CustomBadRequestException } from '../util/exceptions/custom-exceptions/custom-bad-request.exception.js';
import { UserSystemRoleService } from './user-system-role.service.js';
import { EmployeeRoleRow } from '../repository/interface/employee-role-row.interface.js';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    private readonly employeeRepository: EmployeeRepository,
    private readonly jobRoleService: JobRoleService,
    private readonly employeeJobRoleService: EmployeeJobRoleService,
    private readonly jwttil: JwtUtil,
    private readonly firebaseAdmin: FirebaseAdminService,
    private readonly departmentRepository: DepartmentRepository,
    private readonly usercredintionalService: UserCredentionalService,
    private readonly employeeLeaveBalanceService: EmployeeLeaveBalanceService,
    private readonly userSystemRoleService: UserSystemRoleService,
  ) {}

  private async issueTokens(
    employee: { id: number; email: string },
    roleName: string,
  ): Promise<LoginResponse> {
    const accessToken = this.jwttil.generateAccessToken(
      { id: employee.id, email: employee.email },
      roleName,
    );
    const refreshToken = this.jwttil.generateRefreshToken(
      { email: employee.email },
      roleName,
    );

    await this.usercredintionalService.saveRefreshToken(
      employee.id,
      employee.email,
      refreshToken,
      this.jwttil.getExpiry(refreshToken),
    );

    return {
      token: accessToken,
      refreshToken,
      email: employee.email,
      role: roleName,
    };
  }

  async registereEmployee(
    employeeDto: CreateEmployeeDto,
  ): Promise<LoginResponse> {
    if (!employeeDto.password) {
      employeeDto.password = employeeDto.email.split('@')[0];
    }
    if (!employeeDto.employeeId) {
      employeeDto.employeeId =
        await this.employeeRepository.generateEmployeeId();
    }

    if (await this.findEmployeeByEmail(employeeDto.email)) {
      throw new CustomAlreadyExistException(
        'employee already register by this email',
        '',
        409,
      );
    }
    if (!employeeDto.departmentId) {
      throw new NotFoundException('department is empty');
    }

    employeeDto.departmentId = await this.findDepartment(
      employeeDto.departmentId,
    );

    const employee = this.employeeRepo.create({
      ...employeeDto,
      joinDate: new Date(employeeDto.joinDate),
      password: await bcrypt.hash(employeeDto.password, 10),
      googleAccount: employeeDto.googleAccount ?? false,
    });

    const role = await this.jobRoleService.findJobRoleByRoleName(
      RoleName.EMPLOYEE,
    );
    const savedEmployee = await this.employeeRepo.save(employee);

    await this.employeeJobRoleService.createEmployeeJobRole({
      employeeId: savedEmployee.id,
      jobRoleId: role.id,
      startDate: new Date().toISOString(),
    });

    //create leave balance related employee id

    const leaveBlance =
      await this.employeeLeaveBalanceService.createLeaveBalanceWhenRegisterEmployee(
        savedEmployee.id,
        role.id,
      );
    if (!leaveBlance) {
      throw new CustomIllegalArgumentException(
        'failed to vreate leave balance',
      );
    }

    return this.issueTokens(savedEmployee, role.roleName);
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
    const response = await this.issueTokens(savedEmployee, role.roleName);
    response.firebaseToken = await this.firebaseAdmin.createCustomToken(
      String(savedEmployee.id),
    );
    return response;
  }

  async refreshTokens(refreshToken: string): Promise<LoginResponse> {
    try {
      this.jwttil.verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const record = await this.usercredintionalService.findByToken(refreshToken);
    if (!record) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (record.revoked) {
      await this.usercredintionalService.revokeAllForEmployee(
        record.employeeId,
      );
      throw new UnauthorizedException(
        'Refresh token reuse detected, please login again',
      );
    }

    if (record.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const employee = await this.employeeRepository.employeeFindByEmail(
      record.email,
    );
    if (!employee) {
      throw new UnauthorizedException('User not found');
    }
    const role = await this.employeeJobRoleService.findJobRoleByEmployeeId(
      employee.id,
    );

    return this.issueTokens(employee, role.roleName);
  }

  async logout(refreshToken: string): Promise<string> {
    await this.usercredintionalService.revokeByToken(refreshToken);
    return 'logged out';
  }

  async findEmployeeByEmail(email: string): Promise<boolean> {
    const employee = await this.employeeRepository.employeeFindByEmail(email);
    return employee !== null;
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

  async googleAuth(idToken: string) {
    let decoded;
    try {
      decoded = await this.firebaseAdmin.verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException('Invalid Google token');
    }

    const email = decoded.email;
    if (!email) throw new UnauthorizedException('No email in token');

    let employee = await this.employeeRepository.employeeFindByEmail(email);

    if (!employee) {
      const role = await this.jobRoleService.findJobRoleByRoleName(
        RoleName.EMPLOYEE,
      );
      employee = await this.employeeRepo.save({
        fullName: decoded.name ?? '',
        email,
        googleAccount: true,
        employeeId: `EMP${Date.now()}`,
        joinDate: new Date().toISOString().split('T')[0],
        nic: `NIC${Date.now()}`,
        address1: 'N/A',
        empType: 'Permanent',
        contact1: '0000000000',
      });

      const employeJobRoleDto: CreateEmployeeJobRoleDto = {
        employeeId: employee.id,
        jobRoleId: role.id,
        startDate: new Date().toISOString(),
      };
      await this.employeeJobRoleService.createEmployeeJobRole(
        employeJobRoleDto,
      );
    }

    const jobRole = await this.employeeJobRoleService.findJobRoleByEmployeeId(
      employee.id,
    );
    const roleName = jobRole?.roleName ?? 'employee'; // role naththam default

    // 4. Tokens
    // const accessToken = this.jwttil.generateAccessToken(
    //   { employeeId: employee.email },
    //   roleName,
    // );

    const accessToken = this.jwttil.generateAccessToken(
      { id: employee.id, email: employee.email },
      roleName,
    );
    const refreshToken = this.jwttil.generateRefreshToken(
      { email: employee.email },
      roleName,
    );

    return {
      token: accessToken,
      refreshToken,
      email: employee.email,
      role: roleName,
    };
  }

  async findDepartment(id: number): Promise<number> {
    const department = await this.departmentRepository.findDepartmentById(id);
    if (!department) {
      throw new NotFoundException('department not found');
    } else {
      return department.id;
    }
  }

  async deleteEmployee(id: number): Promise<string> {
    const existingEmployee = await this.employeeRepository.employeeFindById(id);
    if (!existingEmployee) {
      throw new NotFoundException('cannot find employee by id');
    }
    // delete leave balance related employe
    const leaveBalance =
      await this.employeeLeaveBalanceService.deleteLeaveBalanceInEmployeeId(id);
    if (!leaveBalance) {
      throw new NotFoundException('cannot find leave balance related employee');
    }
    // delete employee job role related employee
    const employeeJobRole =
      await this.employeeJobRoleService.deleteJobRoleInEmployeeId(id);

    // delete user system role related employee
    const deletedUserSystemRole =
      await this.userSystemRoleService.deleteUserSystemRole(
        existingEmployee.id,
        employeeJobRole,
      );
    if (!deletedUserSystemRole) {
      throw new CustomIllegalArgumentException(
        'cannot update user system role',
      );
    }

    await this.employeeRepo.delete(existingEmployee.id);
    return 'Employee deleted successfully';
  }

  async inactiveEmployee(id: number): Promise<string> {
    const existingEmployee = await this.employeeRepository.employeeFindById(id);
    if (!existingEmployee) {
      throw new NotFoundException('cannot find employee by id');
    }

    // inactive leave balance related employe
    const leaveBalance =
      await this.employeeLeaveBalanceService.inactiveLeaveBalanceInEmployeeId(
        id,
      );
    if (!leaveBalance) {
      throw new NotFoundException('cannot find leave balance related employee');
    }
    // inactive employee job role related employee

    const inactiveEmployeeJobRole =
      await this.employeeJobRoleService.inactiveJobRoleInEmployeeId(id);
    if (inactiveEmployeeJobRole == 0) {
      throw new NotFoundException(
        'cannot find employee job role related employee',
      );
    }
    //inactive user system role
    const inactiveUserSystemRole =
      await this.userSystemRoleService.inactiveUserSystemRole(
        existingEmployee.id,
        inactiveEmployeeJobRole,
      );
    if (!inactiveUserSystemRole) {
      throw new CustomIllegalArgumentException(
        'cannot update user system role',
      );
    }
    existingEmployee.status = false;
    await this.employeeRepo.save(existingEmployee);

    return 'Employee inactive successfully';
  }

  async createEmployee(
    employeeDto: CreateEmployeeDto,
    roleName: string,
  ): Promise<string> {
    if (!employeeDto.password) {
      employeeDto.password = employeeDto.email.split('@')[0];
    }
    if (!employeeDto.employeeId || employeeDto.employeeId == '') {
      employeeDto.employeeId =
        await this.employeeRepository.generateEmployeeId();
    }

    if (await this.findEmployeeByEmail(employeeDto.email)) {
      throw new CustomAlreadyExistException(
        'employee already register by this email',
        '',
        409,
      );
    }
    if (!employeeDto.departmentId) {
      throw new NotFoundException('department is empty');
    }

    employeeDto.departmentId = await this.findDepartment(
      employeeDto.departmentId,
    );

    const employee = this.employeeRepo.create({
      ...employeeDto,
      joinDate: new Date(employeeDto.joinDate),
      password: await bcrypt.hash(employeeDto.password, 10),
      googleAccount: employeeDto.googleAccount ?? false,
    });

    const role = await this.jobRoleService.findJobRoleByRoleName(roleName);
    const savedEmployee = await this.employeeRepo.save(employee);
    const userSystemRole =
      await this.userSystemRoleService.createNewUserSystemRole({
        employeeId: savedEmployee.id,
        systemRoleId: role.id,
        assignedAt: employeeDto.joinDate,
        status: true,
      });

    if (!userSystemRole) {
      throw new CustomIllegalArgumentException('user system role not saved');
    }

    await this.employeeJobRoleService.createEmployeeJobRole({
      employeeId: savedEmployee.id,
      jobRoleId: role.id,
      startDate: employeeDto.joinDate,
    });

    //create leave balance related employee id

    const leaveBlance =
      await this.employeeLeaveBalanceService.createLeaveBalanceWhenRegisterEmployee(
        savedEmployee.id,
        role.id,
      );
    if (!leaveBlance) {
      throw new CustomIllegalArgumentException(
        'failed to vreate leave balance',
      );
    }
    if (!savedEmployee) {
      throw new CustomBadRequestException('failed to create employee');
    }
    return 'employee created';
  }
  async updateEmployee(
    id: number,
    roleName: string,
    dto: UpdateEmployeeDto,
  ): Promise<string> {
    if (!id) {
      throw new NotFoundException('employee id is not found');
    }
    const existing = await this.employeeRepository.employeeFindById(id);
    if (!existing) {
      throw new NotFoundException('employee is not found given id');
    }

    const role = await this.jobRoleService.findJobRoleByRoleName(roleName);

    const normalizedEmail = dto.email?.trim();
    if (
      normalizedEmail &&
      normalizedEmail.toLowerCase() !== existing.email?.trim().toLowerCase()
    ) {
      const emailTaken = await this.employeeRepo
        .createQueryBuilder('emp')
        .where('LOWER(TRIM(emp.email)) = :email', {
          email: normalizedEmail.toLowerCase(),
        })
        .andWhere('emp.id != :id', { id: Number(existing.id) })
        .getExists();
      if (emailTaken) {
        throw new CustomAlreadyExistException(
          'email already exists',
          'Update employee',
        );
      }
    }

    const normalizedNic = dto.nic?.trim();
    if (normalizedNic && normalizedNic !== existing.nic?.trim()) {
      const nicTaken = await this.employeeRepo
        .createQueryBuilder('emp')
        .where('TRIM(emp.nic) = :nic', { nic: normalizedNic })
        .andWhere('emp.id != :id', { id: Number(existing.id) })
        .getExists();
      if (nicTaken) {
        throw new CustomAlreadyExistException(
          'nic already exists',
          'Update employee',
        );
      }
    }

    const normalizedEmpId = dto.employeeId?.trim();
    if (normalizedEmpId && normalizedEmpId !== existing.employeeId?.trim()) {
      const empIdTaken = await this.employeeRepo
        .createQueryBuilder('emp')
        .where('TRIM(emp.employeeId) = :employeeId', {
          employeeId: normalizedEmpId,
        })
        .andWhere('emp.id != :id', { id: Number(existing.id) })
        .getExists();
      if (empIdTaken) {
        throw new CustomAlreadyExistException(
          'employeeId already exists',
          'Update employee',
        );
      }
    }

    let validDepartmentId: number | undefined;
    if (dto.departmentId !== undefined && dto.departmentId !== null) {
      validDepartmentId = await this.findDepartment(dto.departmentId);
    }

    const updateData: Partial<Employee> = {};
    if (normalizedEmpId) updateData.employeeId = normalizedEmpId;
    if (normalizedEmail) updateData.email = normalizedEmail;
    if (normalizedNic) updateData.nic = normalizedNic;
    if (dto.joinDate) updateData.joinDate = new Date(dto.joinDate);
    if (dto.fullName !== undefined) updateData.fullName = dto.fullName;
    if (dto.address1 !== undefined) updateData.address1 = dto.address1;
    if (dto.address2 !== undefined) updateData.address2 = dto.address2;
    if (dto.empType !== undefined) updateData.empType = dto.empType;
    if (dto.contact1 !== undefined) updateData.contact1 = dto.contact1;
    if (dto.contact2 !== undefined) updateData.contact2 = dto.contact2;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.googleAccount !== undefined)
      updateData.googleAccount = dto.googleAccount;
    if (validDepartmentId !== undefined)
      updateData.departmentId = validDepartmentId;
    dto.password = existing.password
    updateData.password = existing.password;
    if (Object.keys(updateData).length > 0) {
      await this.employeeRepo.update({ id: existing.id }, updateData);
    }

    const systemRoleId =
      (await this.userSystemRoleService.findSystemRoleIdByName(
        role.roleName,
      )) ?? Number(role.id);

    const userSystemRole =
      await this.userSystemRoleService.updateUserSystemRole({
        employeeId: existing.id,
        systemRoleId,
        assignedAt: dto.joinDate?.toString() || existing.joinDate.toISOString(),
        status: true,
      });

    if (!userSystemRole) {
      throw new CustomIllegalArgumentException('user system role not saved');
    }

    const currentRoleId =
      await this.employeeJobRoleService.findCurrentJobRoleIdByEmployeeId(
        existing.id,
      );

    if (currentRoleId !== Number(role.id)) {
      const updateJobRole =
        await this.employeeJobRoleService.updateEmployeeJobRoleWhenCreateEmployee(
          {
            employeeId: existing.id,
            jobRoleId: role.id,
            startDate: new Date().toISOString(),
          },
        );
      if (!updateJobRole) {
        throw new CustomIllegalArgumentException(
          'faild to update employee job role',
        );
      }

      const updateLeaveBalance =
        await this.employeeLeaveBalanceService.updateLeaveBalanceWhenRegisterEmployee(
          existing.id,
          role.id,
        );
      if (!updateLeaveBalance) {
        throw new CustomIllegalArgumentException(
          'faild to update employee leave balance',
        );
      }
    }

    return 'updated';
  }

  async getAllEmployee(): Promise<EmployeeRoleRow[]> {
    return await this.employeeRepository.getAllActiveWithRoles();
  }
}
