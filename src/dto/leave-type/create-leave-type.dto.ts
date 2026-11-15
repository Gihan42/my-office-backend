import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { Expose } from 'class-transformer';

export class CreateLeaveTypeDto {
  @IsString()
   @Expose()
  leaveTypeName: string;

  @IsString()
  @IsOptional()
  @Expose()
  description?: string;

  @IsBoolean()
  @IsOptional()
  @Expose()
  requiresApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  @Expose()
  status?: boolean;
}
