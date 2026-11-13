import {
  IsNumber,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateEmployeeLeaveBalanceDto {
  @IsNumber()
  employeeId: number;

  @IsNumber()
  leaveTypeId: number;

  @IsNumber()
  year: number;

  @IsNumber()
  allocatedDays: number;

  @IsNumber()
  @IsOptional()
  usedDays?: number;

  @IsNumber()
  remainingDays: number;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
