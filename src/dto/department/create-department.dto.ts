import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Expose } from 'class-transformer';
export class CreateDepartmentDto {

  @Expose()
  @IsNumber()
  @IsOptional()
  id: number;
  
  @Expose()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  departmentName: string;
  @Expose()
  @IsString()
  @IsOptional()
  @MaxLength(255)
  description?: string;
  @Expose()
  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
