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
import { JwtAuthGuard } from '../auth-guards/jwt.guard';
import { Roles } from '../auth-guards/roles.decorator';
import { RolesGuard } from '../auth-guards/role.guard';
import { LeaveTypeService } from '../service/leave-type.service';
import { CreateLeaveTypeDto } from '../dto/leave-type/create-leave-type.dto';
import { ResponseUtil } from '../util/response/response.util';
import { UpdateLeaveTypeDto } from '../dto/leave-type/update-leave-type.dto';

@Controller('leave-type')
export class LeaveTypeController {
  constructor(private readonly leaveTypeService: LeaveTypeService) {}

  @Post('/create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async createLeaveType(@Body() dto: CreateLeaveTypeDto) {
    const response = await this.leaveTypeService.createLeaveType(dto);
    return new ResponseUtil(201, 'Create Leave Type', response);
  }

  @Put('/update/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async updateLeaveType(
    @Param('id') id: number,
    @Body() dto: UpdateLeaveTypeDto,
  ) {
    const response = await this.leaveTypeService.updateLeaveType(id, dto);
    return new ResponseUtil(201, 'Update Leave Type', response);
  }

  @Put('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async delteLeaveTypeTemporary(@Param('id') id: number) {
    const response = await this.leaveTypeService.deleteLeaveTypeTemporary(id);
    return new ResponseUtil(200, 'Delete Leave Type', response);
  }

  @Delete('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async delteLeaveTypePermanent(@Param('id') id: number) {
    const response = await this.leaveTypeService.deleteLeaveTypePermanent(id);
    return new ResponseUtil(200, 'Delete Leave Type', response);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getAllLeaveType() {
    const response = await this.leaveTypeService.getAllLeaveTypes();
    return new ResponseUtil(200, 'Get All Leave Type', response);
  }

  @Get('/leave-type-id-name')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getLeaveTypeIdAndName() {
    const response = await this.leaveTypeService.getLeaveTypeIdAndName();
    return new ResponseUtil(200, 'Gel Leave Type Id And Name', response);
  }
  
}
