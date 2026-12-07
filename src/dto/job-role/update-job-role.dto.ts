import { PartialType } from '@nestjs/mapped-types';
import { CreateJobRoleDto } from './create-job-role.dto.js';

export class UpdateJobRoleDto extends PartialType(CreateJobRoleDto) {}
