import {
  IsNumber,
  IsDateString,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateUserSystemRoleDto {
  @IsNumber()
  employeeId: number;

  @IsNumber()
  systemRoleId: number;

  @IsDateString()
  assignedAt: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
