import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Employee } from './employee.entity.js';
import { LeaveType } from './leave-type.entity.js';
import type { Relation } from 'typeorm';

@Entity('employee_leave_balance')
export class EmployeeLeaveBalance {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  employeeId: number;

  @Column({ type: 'bigint' })
  leaveTypeId: number;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int' })
  allocatedDays: number;

  @Column({ type: 'int', default: 0 })
  usedDays: number;

  @Column({ type: 'int' })
  remainingDays: number;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Employee, (e) => e.leaveBalances, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employeeId' })
  employee: Relation<Employee>;

  @ManyToOne(() => LeaveType, (lt) => lt.employeeBalances, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'leaveTypeId' })
  leaveType: Relation<LeaveType>;
}
