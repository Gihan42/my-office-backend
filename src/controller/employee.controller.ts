import {
  Controller,
  Post,
  Body,
  Req,
  HttpStatus,
  HttpCode,
  UseGuards,
  Put,
  Param,
  Delete,
  Get,
  Query,
  Patch,
  ParseIntPipe,
  ParseEnumPipe,
} from '@nestjs/common';
import { EmployeeService } from '../service/employee.service.js';
import { CreateEmployeeDto } from '../dto/employee/create-employee.dto.js';
import { ResponseUtil } from '../util/response/response.util.js';
import { AuthenticationRequestDTO } from '../dto/authentication-request/crete-authentication.dto.js';
import { GoogleAuthDto } from '../dto/authentication-request/google-auth.dto.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { RolesGuard } from '../auth-guards/role.guard.js';
import { RefreshTokenDto } from '../dto/refresh-token.dto.js';
import { UpdateEmployeeDto } from '../dto/employee/update-employee.dto.js';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post('/register')
  @HttpCode(HttpStatus.CREATED)
  async registerEmployee(@Body() dto: CreateEmployeeDto) {
    const empResponse = await this.employeeService.registereEmployee(dto);
    return new ResponseUtil(201, 'Create Employee', empResponse);
  }

  @Post('/create/:role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async createEmployee(
    @Body() dto: CreateEmployeeDto,
    @Param('role') role: string,
  ) {
    const empResponse = await this.employeeService.createEmployee(dto, role);
    return new ResponseUtil(201, 'Create Employee', empResponse);
  }

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async loginEmployee(@Body() dto: AuthenticationRequestDTO) {
    const loginResponse = await this.employeeService.loginUser(dto);
    return new ResponseUtil(200, 'Success', loginResponse);
  }

  @Put('/:email/:new_passowrd/change-password')
  @HttpCode(HttpStatus.CREATED)
  async updatePassword(
    @Param('email') email: string,
    @Param('new_passowrd') new_passowrd: string,
  ) {
    await this.employeeService.changePassword(email, new_passowrd);
    return new ResponseUtil(201, 'Success');
  }

  @Post('/reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: { email: string; newPassword: string }) {
    await this.employeeService.changePassword(body.email, body.newPassword);
    return new ResponseUtil(200, 'Password reset successfully');
  }

  @Get('/:email')
  @HttpCode(HttpStatus.OK)
  async findUserByEmailForVerifyAccount(@Param('email') email: string) {
    const response =
      await this.employeeService.findUserByEmailForVerifyAccount(email);

    return new ResponseUtil(200, 'Success', response);
  }

  @Post('google-auth')
  async googleAuth(@Body() dto: GoogleAuthDto) {
    const data = await this.employeeService.googleAuth(dto.idToken);
    return { data };
  }

  @Post('/refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshTokenDto): Promise<ResponseUtil> {
    const response = await this.employeeService.refreshTokens(dto.refreshToken);
    return new ResponseUtil(200, 'Token refreshed', response);
  }

  @Post('/logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body() dto: RefreshTokenDto): Promise<ResponseUtil> {
    const response = await this.employeeService.logout(dto.refreshToken);
    return new ResponseUtil(200, 'Logout successful', response);
  }

  @Put('/update/:id/:role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async updateEmployee(
    @Param('id', ParseIntPipe) id: number,
    @Param('role') role: string,
    @Body() dto: UpdateEmployeeDto,
  ): Promise<ResponseUtil> {

    const response = await this.employeeService.updateEmployee(id, role, dto);
    return new ResponseUtil(200, 'update employee', response);
  }

  @Delete('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async deleteEmployee(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ResponseUtil> {
    const response = await this.employeeService.deleteEmployee(id);
    return new ResponseUtil(200, 'delete employee', response);
  }

  @Patch('/inactive/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async inactiveEmployee(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ResponseUtil> {
    const response = await this.employeeService.inactiveEmployee(id);
    return new ResponseUtil(200, 'employee is inactive ', response);
  }

  @Get('/all/employees')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getAllEmployee(): Promise<ResponseUtil> {
    const response = await this.employeeService.getAllEmployee();
    return new ResponseUtil(200, 'get all employee ', response);
  }
}
