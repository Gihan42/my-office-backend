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
import { JobRoleService } from '../service/jobRole.service.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { RolesGuard } from '../auth-guards/role.guard.js';
import { ResponseUtil } from '../util/response/response.util.js';

@Controller('/job-role')
export class JobRoleController {
  constructor(private readonly jobRoleService: JobRoleService) {}

  @Get('/leave-type-id-name')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getRoleIdAndName() {
    const response = await this.jobRoleService.getRoleIdAndName();
    return new ResponseUtil(200, 'Gel all Job Roll  Id And Name', response);
  };
  
}
