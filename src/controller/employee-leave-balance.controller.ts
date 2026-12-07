import {
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Get,
} from '@nestjs/common';
import { EmployeeLeaveBalanceService } from '../service/employee-leave-balance.service.js';
import { JwtAuthGuard } from '../auth-guards/jwt.guard.js';
import { RolesGuard } from '../auth-guards/role.guard.js';
import { Roles } from '../auth-guards/roles.decorator.js';
import { ResponseUtil } from '../util/response/response.util.js';

@Controller('employee-leave-balance')
export class EmployeeLeaveBalanceController {
  constructor(
    private readonly employeeLeaveBalanceService: EmployeeLeaveBalanceService,
  ) {}

  // @Post('/fill')
  // @HttpCode(HttpStatus.OK)
  // async fillLeaveBalances(): Promise<ResponseUtil> {
  //   const count =
  //     await this.employeeLeaveBalanceService.allocateLeaveBalancesForCurrentYear();
  //   return new ResponseUtil(
  //     200,
  //     `Leave balance fill completed. ${count} new rows inserted.`,
  //     { inserted: count },
  //   );
  // }

  @Get('/')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @HttpCode(HttpStatus.OK)
  async getEmployeeLeaveBalance(@Req() req: any): Promise<ResponseUtil> {
    const empId = Number(req.user.id);
    const response =
      await this.employeeLeaveBalanceService.getLeaveBalancesByEmployeeId(
        empId,
      );
    return new ResponseUtil(
      200,
      'Fetch All  Leave leave balance in employee',
      response,
    );
  }
}
