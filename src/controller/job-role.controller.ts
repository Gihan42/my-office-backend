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
import { JobRoleService } from '../service/jobRole.service';
import { JwtAuthGuard } from '../auth-guards/jwt.guard';
import { Roles } from '../auth-guards/roles.decorator';
import { RolesGuard } from '../auth-guards/role.guard';
import { ResponseUtil } from '../util/response/response.util';

@Controller('/job-role')
export class JobRoleController {
  constructor(private readonly jobRoleService: JobRoleService) {}

  @Get('/leave-type-id-name')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Manager', 'Hr')
  @HttpCode(HttpStatus.OK)
  async getRoleIdAndName() {
    const response = await this.jobRoleService.getRoleIdAndName();
    return new ResponseUtil(200, 'Gel all Job Roll  Id And Name', response);
  };
  
}
