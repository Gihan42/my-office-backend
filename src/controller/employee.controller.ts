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


@Controller('employee')
export class EmployeeController{

    constructor(
        private readonly employeeService:EmployeeService
    ){}

    @Post('/register')
    @HttpCode(HttpStatus.OK)
    async registerEmployee(@Body() dto:CreateEmployeeDto){

      const empResponse= await this.employeeService.registereEmployee(dto);
       return new ResponseUtil(
        201,
        'Create Employee',
        empResponse
       )
    };

    @Post('/login')
    @HttpCode(HttpStatus.OK)
    async loginEmployee(@Body() dto:AuthenticationRequestDTO){
      const loginResponse =await this.employeeService.loginUser(dto);
       return new ResponseUtil(
        201,
        'Success',
        loginResponse
       )
    }
}