import {
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { EmployeeLeaveBalanceService } from '../service/employee-leave-balance.service';
import { JwtAuthGuard } from '../auth-guards/jwt.guard';
import { RolesGuard } from '../auth-guards/role.guard';
import { Roles } from '../auth-guards/roles.decorator';
import { ResponseUtil } from '../util/response/response.util';

@Controller('employee-leave-balance')
export class EmployeeLeaveBalanceController {
  constructor(
    private readonly employeeLeaveBalanceService: EmployeeLeaveBalanceService,
  ) {}

  // POST /employee-leave-balance/fill
  // Manually trigger: insert missing leave balance rows for the current year
  @Post('/fill')
  @HttpCode(HttpStatus.OK)
  async fillLeaveBalances(): Promise<ResponseUtil> {
    const count =
      await this.employeeLeaveBalanceService.allocateLeaveBalancesForCurrentYear();
    return new ResponseUtil(
      200,
      `Leave balance fill completed. ${count} new rows inserted.`,
      { inserted: count },
    );
  }
}
