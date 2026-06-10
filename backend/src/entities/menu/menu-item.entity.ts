// src/entities/menu/menu-item.entity.ts
import {
  Column,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  JoinTable,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Topping } from './topping.entity';
import { MenuItemSize } from './menu-item-size.entity';

@Entity('menu_item')
export class MenuItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true })
  category_id!: number | null;

  @ManyToOne(() => Category, (category) => category.menuItems, {
    nullable: true,
  })
  @JoinColumn({ name: 'category_id' })
  category!: Category | null;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  // Отдельного price здесь нет — цены живут в MenuItemSize.base_price
  // для каждой пары (напиток + размер).

  @Column({ type: 'varchar', nullable: true })
  image_url!: string | null;

  @Column({ type: 'boolean', default: true })
  is_available!: boolean;

  @ManyToMany(() => Topping)
  @JoinTable({
    name: 'menu_item_topping',
    joinColumn: { name: 'menu_item_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'topping_id', referencedColumnName: 'id' },
  })
  toppings!: Topping[];

  @OneToMany(() => MenuItemSize, (size) => size.menuItem)
  sizes!: MenuItemSize[];
}