// src/entities/order/order-item-topping.entity.ts
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';
import { Topping } from '../menu/topping.entity';

@Entity({ name: 'order_item_topping' })
export class OrderItemTopping {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  order_item_id!: number;

  @Column()
  topping_id!: number;

  // снапшоты
  @Column()
  name!: string;

  @Column('numeric', {
    transformer: {
      to: (v: number) => v,
      from: (v: string) => Number(v),
    },
  })
  price!: number;

  @ManyToOne(() => OrderItem, (item) => item.toppings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_item_id' })
  orderItem!: OrderItem;

  @ManyToOne(() => Topping)
  @JoinColumn({ name: 'topping_id' })
  topping!: Topping;
}