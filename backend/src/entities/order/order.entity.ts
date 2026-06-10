// src/entities/order/order.entity.ts
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';
import { OrderStatus } from './order-status.entity';

@Entity({ name: 'order' })
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', nullable: true })
  user_id!: number | null;

  @Column({ type: 'int' })
  status_id!: number;

  @ManyToOne(() => OrderStatus, (status) => status.orders)
  @JoinColumn({ name: 'status_id' })
  status!: OrderStatus;

  @Column('numeric', { precision: 10, scale: 2 })
  total_amount!: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  customer_name!: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  customer_phone!: string | null;

  @Column({ type: 'text', nullable: true })
  customer_comment!: string | null;

  // код выдачи для клиента (и под QR)
  @Column({ type: 'varchar', length: 32, unique: true })
  pickup_code!: string;

  // идентификатор точки/кофейни
  @Column({ type: 'varchar', length: 64 })
  pickup_location_id!: string;

  // payload для QR
  @Column({ type: 'varchar', length: 255 })
  pickup_qr_payload!: string;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  created_at!: Date;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  updated_at!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completed_at!: Date | null;

  @OneToMany(() => OrderItem, (item) => item.order)
  items!: OrderItem[];
}