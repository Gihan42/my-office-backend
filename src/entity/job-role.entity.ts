import { AutoMap } from '@automapper/classes';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { EmployeeJobRole } from './employee-job-role.entity';
import { RoleLeaveAllocation } from './role-leave-allocation.entity';
import { LeaveRequest } from './leave-request.entity';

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
  employees: EmployeeJobRole[];

  @OneToMany(() => RoleLeaveAllocation, (rla) => rla.jobRole)
  leaveAllocations: RoleLeaveAllocation[];

  @OneToMany(() => LeaveRequest, (lr) => lr.jobRole)
  leaveRequests: LeaveRequest[];
}