import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Employee } from './employee.entity';
import { JobRole } from './job-role.entity';

@Entity('employee_job_role')
export class EmployeeJobRole {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  employeeId: number;

  @Column({ type: 'bigint' })
  jobRoleId: number;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'boolean', default: true })
  currentRole: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Employee, (e) => e.jobRoles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @ManyToOne(() => JobRole, (jr) => jr.employees, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'jobRoleId' })
  jobRole: JobRole;
}
