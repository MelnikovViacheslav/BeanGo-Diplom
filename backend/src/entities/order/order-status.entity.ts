// src/entities/order/order-status.entity.ts
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_status')
export class OrderStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'code', type: 'varchar', length: 32 })
  code: string; // NEW, PREPARING, READY, COMPLETED, CANCELLED

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string; // "Новый", "Готовится", ...

  @Column({ name: 'description', type: 'varchar', length: 255, nullable: true })
  description: string | null;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  @OneToMany(() => Order, (order) => order.status)
  orders: Order[];
}