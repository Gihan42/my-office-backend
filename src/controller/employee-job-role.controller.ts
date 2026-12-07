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
  Query,ParseIntPipe 
} from '@nestjs/common';
import { EmployeeJobRoleService } from '../service/employee-job-role.service.js';
import { ResponseUtil } from '../util/response/response.util.js';

@Controller('employee-job-role')
export class EmployeeJobRoleController {
constructor(
    private readonly employRoleService:EmployeeJobRoleService
){}

 @Get('/get-employee-job-role')
  @HttpCode(HttpStatus.OK)
  async findUserByEmailForVerifyAccount():Promise<ResponseUtil> {
    const response =
      await this.employRoleService.getEmployeesByJobRoles();
    return new ResponseUtil(200, 'Success', response);
  }

    
}