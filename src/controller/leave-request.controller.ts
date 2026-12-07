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
} from '@nestjs/common';
import { LeaveRequestService } from '../service/leave-request.service.js';
import { ResponseUtil } from '../util/response/response.util.js';
import { CreateLeaveRequestDto } from '../dto/leave-request/create-leave-request.dto.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { RolesGuard } from '../auth-guards/role.guard.js';

@Controller('leave-request')
export class LeaveRequestController {
  constructor(private readonly leaveRequestService: LeaveRequestService) {}

  @Post('/create')
  @HttpCode(HttpStatus.CREATED)
  async createLeaveRequest(
    @Body() dto: CreateLeaveRequestDto,
  ): Promise<ResponseUtil> {
    const response = await this.leaveRequestService.createLeaveRequset(dto);
    return new ResponseUtil(201, 'Created Leaveuest Successfully', response);
  }

  @Patch('/canceled')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async canceledLeaveRequest(
    @Query('id') id: number,
    @Query('cancellationReason') cancellationReason: string,
  ): Promise<ResponseUtil> {
    const response = await this.leaveRequestService.cancelLeaveRequest(
      id,
      cancellationReason,
    );
    return new ResponseUtil(
      201,
      'Canceled  Leave request Successfully',
      response,
    );
  }

  @Get('/byEmpId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @HttpCode(HttpStatus.OK)
  async getAllRequestByEmployeeId(@Req() req: any): Promise<ResponseUtil> {
    const empId = Number(req.user.id);
    const response =
      await this.leaveRequestService.getAllLeaveRequestByEmployeeId(empId);
    return new ResponseUtil(
      200,
      'Fetch All  Leave request by employee',
      response,
    );
  }

  @Get('/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getAllLeaveRequest(): Promise<ResponseUtil> {
    const response = await this.leaveRequestService.getAllLeaveRequest();
    return new ResponseUtil(
      200,
      'Fetch All Leave Request Successfully',
      response,
    );
  }

  @Get('/count/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getCountInPendingStatusInLeaveRequest(): Promise<ResponseUtil> {
    const response =
      await this.leaveRequestService.getCountInPendingStatusInLeaveRequest();
    return new ResponseUtil(
      200,
      'Count in Pending Status of Leave Request',
      response,
    );
  }

  @Get('department-employee-leaves')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getDepartmentEmployeeLeaves(
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
  ): Promise<ResponseUtil> {
    const response = await this.leaveRequestService.getDepartmentEmployeeLeaves(
      fromDate,
      toDate,
    );
    return new ResponseUtil(200, 'Department Employee Leave Summary', response);
  }
  
  @Get('all-details')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getAllLeaveRequestDetails(): Promise<ResponseUtil> {
    const response = await this.leaveRequestService.getAllLeaveRequestDetails();
    return new ResponseUtil(200, 'All Leave Request Details', response);
  }

  }

