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
import { LeaveAllocateService } from '../service/leave-allocate.service.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { RolesGuard } from '../auth-guards/role.guard.js';
import { CreateRoleLeaveAllocationDto } from '../dto/role-leave-allocation/create-role-leave-allocation.dto.js';
import { ResponseUtil } from '../util/response/response.util.js';
import { UpdateRoleLeaveAllocationDto } from '../dto/role-leave-allocation/update-role-leave-allocation.dto.js';

@Controller('leave-allocate')
export class LeaveAllocateController {
  constructor(private readonly leaveAllocateService: LeaveAllocateService) {}

  @Post('/create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async createLeaveAllocate(
    @Body() dto: CreateRoleLeaveAllocationDto,
  ): Promise<ResponseUtil> {
    const response =
      await this.leaveAllocateService.createRoleToLeaveAllocate(dto);
    return new ResponseUtil(201, ' Leave Allocated Sucessfully', response);
  }

  @Put('/update/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async updateLeaveAllocate(
    @Param('id') id: number,
    @Body() dto: UpdateRoleLeaveAllocationDto,
  ): Promise<ResponseUtil> {
    const response = await this.leaveAllocateService.updateRoleToLeaveAllocate(
      id,
      dto,
    );
    return new ResponseUtil(
      201,
      ' Leave Allocate Update Sucessfully',
      response,
    );
  }

  @Put('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async delteLeaveAllocateTemporary(@Param('id') id: number) {
    const response = await this.leaveAllocateService.deleteLeaveAllocateTemporary(id);
    return new ResponseUtil(200, 'Delete Leave Allocate Temporary', response);
  }
  
  @Delete('/delete/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async delteLeaveAllocatePermanent(@Param('id') id: number) {
    const response = await this.leaveAllocateService.deleteLeaveAllocatePermanent(id);
    return new ResponseUtil(200, 'Delete Leave Allocate Permently ', response);
  }
  
  @Get('/get-all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getAllLeaveAllocations() {
    const response = await this.leaveAllocateService.getAllLeaveAllocations();
    return new ResponseUtil(200, 'All Leave Allocations', response);
  }

  
}
