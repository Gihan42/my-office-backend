import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { LeaveRequest } from './leave-request.entity.js';
import { Employee } from './employee.entity.js';
import type { Relation } from 'typeorm';

@Entity('leave_approval')
export class LeaveApproval {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  leaveRequestId: number;

  @Column({ type: 'bigint' })
  actionByEmployeeId: number;

  @Column({ type: 'varchar' })
  action: string;

  @Column({ type: 'varchar', nullable: true })
  comment: string;

  @Column({ type: 'timestamp' })
  actionDate: Date;

  @ManyToOne(() => LeaveRequest, (lr) => lr.approvals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leaveRequestId' })
  leaveRequest: Relation<LeaveRequest>;

  @ManyToOne(() => Employee, (e) => e.leaveApprovals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'actionByEmployeeId' })
  actionByEmployee: Relation<Employee>;
}
