import { IsString, IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { Expose } from 'class-transformer';

export class CreateLeaveTypeDto {

  @IsNumber()
  @IsOptional()
  @Expose()
  id?: number;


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
