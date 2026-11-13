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


@Controller('employee')
export class EmployeeController{

    constructor(
        private readonly employeeService:EmployeeService
    ){}

    @Post('/register')
    @HttpCode(HttpStatus.OK)
    async registerEmployee(@Body() dto:CreateEmployeeDto){
      const defaultPassword = dto.email.split('@')[0];
      if(dto.password===''||dto.password===null ){
      dto.password=defaultPassword;     
      }
      const empResponse= await this.employeeService.registereEmployee(dto);
       return new ResponseUtil(
        201,
        'Create Employee',
        empResponse
       )
    };

   
}