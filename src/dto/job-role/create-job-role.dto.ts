import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateJobRoleDto {
  @IsString()
  roleName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
