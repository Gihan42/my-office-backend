import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { JobRole } from './job-role.entity';
import { LeaveType } from './leave-type.entity';

@Entity('role_leave_allocation')
export class RoleLeaveAllocation {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  jobRoleId: number;

  @Column({ type: 'bigint' })
  leaveTypeId: number;

  @Column({ type: 'int' })
  annualEntitlement: number;

  @Column({ type: 'int' })
  effectiveYear: number;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => JobRole, (jr) => jr.leaveAllocations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'jobRoleId' })
  jobRole: JobRole;

  @ManyToOne(() => LeaveType, (lt) => lt.roleAllocations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'leaveTypeId' })
  leaveType: LeaveType;
}
