import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { Employee } from './employee.entity';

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
  leaveRequest: LeaveRequest;

  @ManyToOne(() => Employee, (e) => e.leaveApprovals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'actionByEmployeeId' })
  actionByEmployee: Employee;
}
