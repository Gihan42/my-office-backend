import { AutoMap } from '@automapper/classes';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { EmployeeJobRole } from './employee-job-role.entity.js';
import { RoleLeaveAllocation } from './role-leave-allocation.entity.js';
import { LeaveRequest } from './leave-request.entity.js';
import type { Relation } from 'typeorm';

@Entity('job_role')
export class JobRole {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @AutoMap()
  @Column({ type: 'varchar', unique: true })
  roleName: string;

  @AutoMap()
  @Column({ type: 'varchar', nullable: true })
  description: string;

  @AutoMap()
  @Column({ type: 'boolean', default: true })
  status: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => EmployeeJobRole, (ejr) => ejr.jobRole)
  employees: Relation<EmployeeJobRole[]>;

  @OneToMany(() => RoleLeaveAllocation, (rla) => rla.jobRole)
  leaveAllocations: Relation<RoleLeaveAllocation[]>;

  @OneToMany(() => LeaveRequest, (lr) => lr.jobRole)
  leaveRequests: Relation<LeaveRequest[]>;
}