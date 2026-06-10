// src/entities/menu/menu-item-size.entity.ts
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { MenuItem } from './menu-item.entity';
import { CupSize } from './cup-size.entity';

@Entity('menu_item_size')
export class MenuItemSize {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  menu_item_id!: number;

  @Column()
  cup_size_id!: number;

  @ManyToOne(() => MenuItem, (mi) => mi.sizes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'menu_item_id' })
  menuItem!: MenuItem;

  @ManyToOne(() => CupSize, (cs) => cs.menuItemSizes, { eager: true })
  @JoinColumn({ name: 'cup_size_id' })
  cupSize!: CupSize;

  @Column('numeric', {
    transformer: {
      to: (v: number) => v,
      from: (v: string) => Number(v),
    },
  })
  base_price!: number;

  // Показывать ли этот размер по умолчанию (обычно "средний" стакан)
  @Column({ type: 'boolean', default: false })
  is_default!: boolean;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;

  @Column({ type: 'int', default: 0 })
  sort_order!: number;
}