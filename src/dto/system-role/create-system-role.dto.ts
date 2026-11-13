import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateSystemRoleDto {
  @IsString()
  roleName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
