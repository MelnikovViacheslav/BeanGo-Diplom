// src/entities/order/order-item.entity.ts
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Order } from './order.entity';
import { MenuItem } from '../menu/menu-item.entity';
import { CupSize } from '../menu/cup-size.entity';
import { OrderItemTopping } from './order-item-topping.entity';

@Entity({ name: 'order_item' })
export class OrderItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  order_id!: number;

  @Column()
  menu_item_id!: number;

  @Column()
  cup_size_id!: number; // выбранный размер

  @Column()
  quantity!: number;

  @Column('numeric', {
    precision: 10,
    scale: 2,
    transformer: {
      to: (v: number) => v,
      from: (v: string) => Number(v),
    },
  })
  unit_price!: number; // цена за 1 шт. выбранного размера (без допингов)

  @Column('numeric', {
    precision: 10,
    scale: 2,
    transformer: {
      to: (v: number) => v,
      from: (v: string) => Number(v),
    },
  })
  line_total!: number; // итог по строке (с учетом допингов и quantity)

  // снапшоты для истории
  @Column({ type: 'varchar', length: 255, nullable: true })
  name_snapshot!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  size_snapshot!: string | null;

  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'order_id' })
  order!: Order;

  @ManyToOne(() => MenuItem)
  @JoinColumn({ name: 'menu_item_id' })
  menuItem!: MenuItem;

  @ManyToOne(() => CupSize)
  @JoinColumn({ name: 'cup_size_id' })
  cupSize!: CupSize;

  @OneToMany(
    () => OrderItemTopping,
    (orderItemTopping) => orderItemTopping.orderItem,
  )
  toppings!: OrderItemTopping[];
}