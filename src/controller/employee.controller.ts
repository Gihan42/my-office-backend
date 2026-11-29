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
} from '@nestjs/common';
import { EmployeeService } from '../service/employee.service';
import { CreateEmployeeDto } from '../dto/employee/create-employee.dto';
import { ResponseUtil } from '../util/response/response.util';
import { AuthenticationRequestDTO } from '../dto/authentication-request/crete-authentication.dto';
import { GoogleAuthDto } from '../dto/authentication-request/google-auth.dto';
import { JwtAuthGuard } from '../auth-guards/jwt.guard';
import { Roles } from '../auth-guards/roles.decorator';
import { RolesGuard } from '../auth-guards/role.guard';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Get('/sample')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager')
  @HttpCode(HttpStatus.OK)
  async sampleGet(): Promise<string> {
    console.log('awa');
    return 'ok';
  }

  @Post('/register')
  @HttpCode(HttpStatus.CREATED)
  async registerEmployee(@Body() dto: CreateEmployeeDto) {
    const empResponse = await this.employeeService.registereEmployee(dto);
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
}
