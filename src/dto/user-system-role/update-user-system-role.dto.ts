import { PartialType } from '@nestjs/mapped-types';
import { CreateUserSystemRoleDto } from './create-user-system-role.dto.js';

export class UpdateUserSystemRoleDto extends PartialType(CreateUserSystemRoleDto) {}
