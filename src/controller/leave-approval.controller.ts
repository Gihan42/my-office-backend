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
import { LeaveApprovalService } from '../service/leave-approval.service';
import { ResponseUtil } from '../util/response/response.util';
import { JwtAuthGuard } from '../auth-guards/jwt.guard';
import { Roles } from '../auth-guards/roles.decorator';
import { RolesGuard } from '../auth-guards/role.guard';
import { CreateLeaveApprovalDto } from '../dto/leave-approval/create-leave-approval.dto';

@Controller('leave-approval')
export class LeaveApprovalController {
  constructor(private readonly leaveApprovalService: LeaveApprovalService) {}

  @Post('/create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.CREATED)
  async createLeaveApproval(
    @Body() dto: CreateLeaveApprovalDto,
  ): Promise<ResponseUtil> {
    const response = await this.leaveApprovalService.createLeaveApprovel(dto);
    return new ResponseUtil(
      201,
      ' Leave Approvel Create Sucessfully',
      response,
    );
  }
}
