import { PartialType } from '@nestjs/mapped-types';
import { CreateLeaveApprovalDto } from './create-leave-approval.dto.js';

export class UpdateLeaveApprovalDto extends PartialType(CreateLeaveApprovalDto) {}
