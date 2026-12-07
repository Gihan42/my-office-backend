import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { RoleLeaveAllocation } from './role-leave-allocation.entity.js';
import { EmployeeLeaveBalance } from './employee-leave-balance.entity.js';
import { LeaveRequest } from './leave-request.entity.js';
import type { Relation } from 'typeorm';

@Entity('leave_type')
export class LeaveType {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  leaveTypeName: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: true })
  requiresApproval: boolean;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => RoleLeaveAllocation, (rla) => rla.leaveType)
  roleAllocations: Relation<RoleLeaveAllocation[]>;

  @OneToMany(() => EmployeeLeaveBalance, (elb) => elb.leaveType)
  employeeBalances: Relation<EmployeeLeaveBalance[]>;

  @OneToMany(() => LeaveRequest, (lr) => lr.leaveType)
  leaveRequests: Relation<LeaveRequest[]>;
}
