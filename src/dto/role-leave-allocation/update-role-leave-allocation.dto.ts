import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleLeaveAllocationDto } from './create-role-leave-allocation.dto';

export class UpdateRoleLeaveAllocationDto extends PartialType(CreateRoleLeaveAllocationDto) {}
