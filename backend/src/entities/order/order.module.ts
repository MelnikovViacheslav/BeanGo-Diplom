// src/entities/orders/order.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { OrderItemTopping } from './order-item-topping.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { MenuItem } from '../menu/menu-item.entity';
import { MenuItemSize } from '../menu/menu-item-size.entity';
import { Topping } from '../menu/topping.entity';
import { User } from '../auth/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      OrderItemTopping,
      MenuItem,
      MenuItemSize,
      Topping,
      User,
    ]),
  ],
  providers: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}