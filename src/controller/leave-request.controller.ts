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
import { LeaveRequestService } from "../service/leave-request.service";
import { ResponseUtil } from "../util/response/response.util";
import { CreateLeaveRequestDto } from "../dto/leave-request/create-leave-request.dto";

@Controller('leave-request')
export class LeaveRequestController{

    constructor(
        private readonly leaveRequestService : LeaveRequestService
    ){}

    @Post('/create')
    @HttpCode(HttpStatus.CREATED)
    async createLeaveRequest(@Body() dto : CreateLeaveRequestDto):Promise<ResponseUtil>{
       const response = await this.leaveRequestService.createLeaveRequset(dto);
        return new ResponseUtil(201, 'Created Leaveuest Successfully', response);
    }

}