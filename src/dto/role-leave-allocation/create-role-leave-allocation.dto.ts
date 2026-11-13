import {
  IsNumber,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateRoleLeaveAllocationDto {
  @IsNumber()
  jobRoleId: number;

  @IsNumber()
  leaveTypeId: number;

  @IsNumber()
  annualEntitlement: number;

  @IsNumber()
  effectiveYear: number;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
