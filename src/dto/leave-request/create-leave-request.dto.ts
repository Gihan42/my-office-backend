import {
  IsString,
  IsNumber,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateLeaveRequestDto {
  @IsString()
  requestNo: string;

  @IsNumber()
  employeeId: number;

  @IsNumber()
  leaveTypeId: number;

  @IsNumber()
  jobRoleId: number;

  @IsDateString()
  fromDate: string;

  @IsDateString()
  toDate: string;

  @IsNumber()
  totalDays: number;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsDateString()
  submittedAt: string;

  @IsString()
  @IsOptional()
  cancellationReason?: string;
}
