import { PartialType } from '@nestjs/mapped-types';
import { CreateEmployeeLeaveBalanceDto } from './create-employee-leave-balance.dto';

export class UpdateEmployeeLeaveBalanceDto extends PartialType(CreateEmployeeLeaveBalanceDto) {}
