import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Employee } from './employee.entity';
import { LeaveType } from './leave-type.entity';
import { JobRole } from './job-role.entity';
import { LeaveApproval } from './leave-approval.entity';

@Entity('leave_request')
export class LeaveRequest {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  requestNo: string;

  @Column({ type: 'bigint' })
  employeeId: number;

  @Column({ type: 'bigint' })
  leaveTypeId: number;

  @Column({ type: 'bigint' })
  jobRoleId: number;

  @Column({ type: 'date' })
  fromDate: Date;

  @Column({ type: 'date' })
  toDate: Date;

  @Column({ type: 'int' })
  totalDays: number;

  @Column({ type: 'varchar', nullable: true })
  reason: string;

  @Column({ type: 'varchar', default: 'PENDING' })
  status: string;

  @Column({ type: 'timestamp' })
  submittedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'varchar', nullable: true })
  cancellationReason: string;

  @ManyToOne(() => Employee, (e) => e.leaveRequests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @ManyToOne(() => LeaveType, (lt) => lt.leaveRequests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leaveTypeId' })
  leaveType: LeaveType;

  @ManyToOne(() => JobRole, (jr) => jr.leaveRequests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'jobRoleId' })
  jobRole: JobRole;

  @OneToMany(() => LeaveApproval, (la) => la.leaveRequest)
  approvals: LeaveApproval[];
}
