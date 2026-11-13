import {
  IsNumber,
  IsString,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateLeaveApprovalDto {
  @IsNumber()
  leaveRequestId: number;

  @IsNumber()
  actionByEmployeeId: number;

  @IsString()
  action: string;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsDateString()
  actionDate: string;
}
