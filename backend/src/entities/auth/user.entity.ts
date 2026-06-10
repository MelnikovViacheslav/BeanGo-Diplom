// src/entities/auth/user.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';
import { UserRole } from './user-role.entity';

@Entity('user')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', unique: true, nullable: true })
  email!: string | null;

  // имя / логин пользователя
  @Column({ type: 'varchar', nullable: true })
  login!: string | null;

  // контактный телефон
  @Column({ type: 'varchar', nullable: true })
  phone!: string | null;

  // сохранённая корзина пользователя
  @Column({ type: 'jsonb', nullable: true })
  cart_json!: any | null;

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles!: UserRole[];
}