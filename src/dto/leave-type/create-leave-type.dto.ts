import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateLeaveTypeDto {
  @IsString()
  leaveTypeName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  requiresApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
