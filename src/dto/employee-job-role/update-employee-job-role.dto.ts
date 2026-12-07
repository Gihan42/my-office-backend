import { PartialType } from '@nestjs/mapped-types';
import { CreateEmployeeJobRoleDto } from './create-employee-job-role.dto.js';

export class UpdateEmployeeJobRoleDto extends PartialType(CreateEmployeeJobRoleDto) {}
