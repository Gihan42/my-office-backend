import { PartialType } from '@nestjs/mapped-types';
import { CreateUserSystemRoleDto } from './create-user-system-role.dto';

export class UpdateUserSystemRoleDto extends PartialType(CreateUserSystemRoleDto) {}
