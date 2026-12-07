import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Employee } from './employee.entity.js';
import { SystemRole } from './system-role.entity.js';
import type { Relation } from 'typeorm';

@Entity('user_system_role')
export class UserSystemRole {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint' })
  employeeId: number;

  @Column({ type: 'bigint' })
  systemRoleId: number;

  @Column({ type: 'timestamp' })
  assignedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  endDate: Date;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @ManyToOne(() => Employee, (e) => e.systemRoles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'employeeId' })
  employee: Relation<Employee>;

  @ManyToOne(() => SystemRole, (sr) => sr.userAssignments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'systemRoleId' })
  systemRole: Relation<SystemRole>;
}
