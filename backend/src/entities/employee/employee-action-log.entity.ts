// src/entities/employee/employee-action-log.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'employee_action_log' })
export class EmployeeActionLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int', nullable: true })
  order_id: number | null;

  @Column({ type: 'varchar', length: 64 })
  action: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  from_status: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  to_status: string | null;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  created_at: Date;
}