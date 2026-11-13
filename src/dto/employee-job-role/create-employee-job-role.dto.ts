import {
  IsNumber,
  IsDateString,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateEmployeeJobRoleDto {
  @IsNumber()
  employeeId: number;

  @IsNumber()
  jobRoleId: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsBoolean()
  @IsOptional()
  currentRole?: boolean;
}
