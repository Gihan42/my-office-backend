import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { EmployeeJobRole } from './employee-job-role.entity';
import { UserSystemRole } from './user-system-role.entity';
import { EmployeeLeaveBalance } from './employee-leave-balance.entity';
import { LeaveRequest } from './leave-request.entity';
import { LeaveApproval } from './leave-approval.entity';
import { Department } from './department.entity';
import { ManyToOne, JoinColumn } from 'typeorm';

@Entity('employee')
export class Employee {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  employeeId: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'date' })
  joinDate: Date;

  @Column({ type: 'varchar' })
  fullName: string;

  @Column({ type: 'varchar', unique: true })
  nic: string;

  @Column({ type: 'varchar' })
  address1: string;

  @Column({ type: 'varchar', nullable: true })
  address2: string;

  @Column({ type: 'varchar' })
  empType: string;

  @Column({ type: 'varchar' })
  contact1: string;

  @Column({ type: 'varchar', nullable: true })
  contact2: string;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @Column({ type: 'boolean', default: false })
  googleAccount: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => EmployeeJobRole, (ejr) => ejr.employee)
  jobRoles: EmployeeJobRole[];

  @OneToMany(() => UserSystemRole, (usr) => usr.employee)
  systemRoles: UserSystemRole[];

  @OneToMany(() => EmployeeLeaveBalance, (elb) => elb.employee)
  leaveBalances: EmployeeLeaveBalance[];

  @OneToMany(() => LeaveRequest, (lr) => lr.employee)
  leaveRequests: LeaveRequest[];

  @OneToMany(() => LeaveApproval, (la) => la.actionByEmployee)
  leaveApprovals: LeaveApproval[];
   @Column({ type: 'bigint', nullable: true })
  departmentId: number;

  @ManyToOne(() => Department, (d) => d.employees, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'departmentId' })
  department: Department;
}
