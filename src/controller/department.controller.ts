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
import { CreateDepartmentDto } from '../dto/department/create-department.dto.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { RolesGuard } from '../auth-guards/role.guard.js';
import { ResponseUtil } from '../util/response/response.util.js';
import { DepartmentService } from '../service/department.service.js';
import { UpdateDepartmentDto } from '../dto/department/update-department.dto.js';

@Controller('department')
export class DepartmentController {
  constructor(private readonly departmentservice: DepartmentService) {}

  @Post('/create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async createDepartment(
    @Body() dto: CreateDepartmentDto,
  ): Promise<ResponseUtil> {
    const response = await this.departmentservice.createDepartment(dto);
    return new ResponseUtil(201, 'Department Created Successfully', response);
  }

  @Put('/update/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async updateeDepartment(@Param('id', ParseIntPipe) id:number,
    @Body() dto: UpdateDepartmentDto,
  ): Promise<ResponseUtil> {
    const response = await this.departmentservice.updateDepartment(id,dto);
    return new ResponseUtil(200, 'Department Updated Successfully', response);
  };
  
  @Delete('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async deleteDepartment(@Param('id', ParseIntPipe) id:number,
  ): Promise<ResponseUtil> {
    const response = await this.departmentservice.deleteDepartment(id);
    return new ResponseUtil(200, 'Department Deleted Successfully', response);
  };

  @Put('/inactive/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async inActiveDepartment(@Param('id', ParseIntPipe) id:number,
  ): Promise<ResponseUtil> {
    const response = await this.departmentservice.deactivateDepartment(id);
    return new ResponseUtil(200, 'Department Inactive Successfully', response);
  };
  
  @Get('/get')
  @HttpCode(HttpStatus.OK)
  async getAllDepartment(): Promise<ResponseUtil> {
    const response = await this.departmentservice.getAllDepartment();
    return new ResponseUtil(200, 'Department Fetched Successfully', response);
  }

  

  


}
