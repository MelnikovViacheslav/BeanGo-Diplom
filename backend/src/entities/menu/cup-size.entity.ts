// src/entities/menu/cup-size.entity.ts
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { MenuItemSize } from './menu-item-size.entity';

@Entity('cup_size')
export class CupSize {
  @PrimaryGeneratedColumn()
  id!: number;

  // Уникальный код размера, можно использовать в фронте
  // для логики выбора "среднего" стакана (например, 'M', '0.4' и т.п.)
  @Column({ unique: true })
  code!: string; // '0.33', '0.5', '0.7'

  @Column()
  name!: string; // 'Маленький', 'Средний', 'Большой'

  @Column({ type: 'numeric' })
  volume_l!: number;

  // Коэффициент, если захочешь считать цену от базовой.
  // Сейчас фактическая цена сидит в MenuItemSize.base_price.
  @Column({ type: 'numeric', default: 1.0 })
  price_coef!: number;

  @Column({ type: 'int', default: 0 })
  sort_order!: number;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;

  @OneToMany(() => MenuItemSize, (mis) => mis.cupSize)
  menuItemSizes!: MenuItemSize[];
}