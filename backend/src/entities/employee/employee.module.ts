// src/entities/employee/employee.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeOrdersController } from './employee-orders.controller';
import { AuthModule } from '../auth/auth.module';
import { Order } from '../order/order.entity';
import { OrderStatus } from '../order/order-status.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Order, OrderStatus]),
  ],
  controllers: [EmployeeOrdersController],
})
export class EmployeeModule {}