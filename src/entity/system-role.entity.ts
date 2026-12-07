import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { UserSystemRole } from './user-system-role.entity.js';
import type { Relation } from 'typeorm';

@Entity('system_role')
export class SystemRole {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', unique: true })
  roleName: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @CreateDateColumn({ type: 'timestamp',default: () => 'CURRENT_TIMESTAMP'  })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => UserSystemRole, (usr) => usr.systemRole)
  userAssignments: Relation<UserSystemRole[]>;
}
