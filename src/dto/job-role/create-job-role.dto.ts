import { AutoMap } from '@automapper/classes';
import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateJobRoleDto {
  @AutoMap()
  @IsString()
  roleName: string;

  @AutoMap()
  @IsString()
  @IsOptional()
  description?: string;

  @AutoMap()
  @IsBoolean()
  @IsOptional()
  status?: boolean;
}