// src/entities/menu/topping.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('topping')
export class Topping {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column('numeric', {
    transformer: {
      to: (v: number) => v,
      from: (v: string) => Number(v),
    },
  })
  price!: number;

  @Column({ default: true })
  is_active!: boolean;

  @Column({ type: 'int', default: 0 })
  sort_order!: number;
}