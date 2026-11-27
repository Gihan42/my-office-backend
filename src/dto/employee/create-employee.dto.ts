import {
  IsString,
  IsEmail,
  IsDateString,
  IsBoolean,
  IsNumber,
  IsOptional,
  MinLength,
} from 'class-validator';
import { AutoMap } from '@automapper/classes';
export class CreateEmployeeDto {
  @IsString()
  @AutoMap()
  employeeId: string;

  @IsEmail()
  @AutoMap()
  email: string;

  @IsString()
  @AutoMap()
  @MinLength(6)
  password: string;

  @IsDateString()
  @AutoMap()
  joinDate: string;

  @IsString()
  @AutoMap()
  fullName: string;

  @IsString()
  @AutoMap()
  nic: string;

  @IsString()
  @AutoMap()
  address1: string;

  @IsString()
  @AutoMap()
  @IsOptional()
  address2?: string;

  @IsString()
  @AutoMap()
  empType: string;

  @IsString()
  @AutoMap()
  contact1: string;

  @IsString()
  @AutoMap()
  @IsOptional()
  contact2?: string;

  @IsBoolean()
  @AutoMap()
  @IsOptional()
  status?: boolean;

  @IsBoolean()
  @AutoMap()
  @IsOptional()
  googleAccount: boolean;

  @IsNumber()
  @AutoMap()
  @IsOptional()
  departmentId?: number;
}
