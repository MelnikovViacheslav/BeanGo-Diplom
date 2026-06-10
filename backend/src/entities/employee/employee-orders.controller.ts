// src/entities/employee/employee-orders.controller.ts
import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    UseGuards,
  } from '@nestjs/common';
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  import { JwtAuthGuard } from '../auth/jwt-auth.guard';
  import { Order } from '../order/order.entity';
  import { OrderStatus } from '../order/order-status.entity';
  
  type EmployeeOrderItemToppingDto = {
    id: number;
    name: string;
  };
  
  type EmployeeOrderItemDto = {
    id: number;
    name: string;
    quantity: number;
    cupSizeName?: string | null;
    price: number;
    toppings: EmployeeOrderItemToppingDto[];
  };
  
  type EmployeeOrderDto = {
    id: number;
    orderNumber: string;
    customerName: string | null;
    itemsSummary: string;
    createdAt: string;
    status: {
      isCompleted: boolean;
      isDelivered: boolean;
    };
    items: EmployeeOrderItemDto[];
  };
  
  type OrderStatusPatchDto = {
    isCompleted?: boolean;
    isDelivered?: boolean;
  };
  
  @Controller('employee')
  @UseGuards(JwtAuthGuard)
  export class EmployeeOrdersController {
    constructor(
      @InjectRepository(Order)
      private readonly orderRepo: Repository<Order>,
      @InjectRepository(OrderStatus)
      private readonly statusRepo: Repository<OrderStatus>,
    ) {}
  
    private mapOrderToDto(order: Order, index: number): EmployeeOrderDto {
      const ord: any = order;
  
      const orderNumber =
        ord.pickup_code ||
        ord.pickupCode ||
        String(ord.id ?? index + 1);
  
      const createdRaw = ord.created_at ?? ord.createdAt ?? new Date();
      const createdDate =
        createdRaw instanceof Date ? createdRaw : new Date(createdRaw);
  
      const statusEntity: OrderStatus | null = ord.status ?? null;
      const statusCode = statusEntity?.code ?? 'NEW';
  
      const isCompleted =
        statusCode === 'READY' || statusCode === 'COMPLETED';
      const isDelivered = statusCode === 'COMPLETED';
  
      const rawItems: any[] = ord.items ?? [];
  
      const items: EmployeeOrderItemDto[] = rawItems.map((item) => {
        const toppings: EmployeeOrderItemToppingDto[] = (item.toppings ?? []).map(
          (it: any) => ({
            id: it.id,
            name: it.topping?.name ?? 'Без названия',
          }),
        );
  
        return {
          id: item.id,
          name: item.menuItem?.name ?? 'Без названия',
          quantity: item.quantity ?? 1,
          cupSizeName: item.cupSize?.name ?? null,
          price: Number(item.price ?? 0),
          toppings,
        };
      });
  
      const itemsSummary =
        items.length > 0
          ? items
              .map((item) => `${item.name} ×${item.quantity}`)
              .join(', ')
          : 'Без позиций';
  
      return {
        id: ord.id,
        orderNumber,
        customerName: ord.customer_name ?? ord.customerName ?? null,
        itemsSummary,
        createdAt: createdDate.toISOString(),
        status: {
          isCompleted,
          isDelivered,
        },
        items,
      };
    }
  
    @Get('orders')
    async getOrders(): Promise<EmployeeOrderDto[]> {
      const orders = await this.orderRepo.find({
        relations: {
          items: {
            menuItem: true,
            cupSize: true,
            toppings: { topping: true },
          },
          status: true,
        } as any,
        order: { id: 'DESC' } as any,
        take: 50,
      });
  
      return orders.map((order, index) => this.mapOrderToDto(order, index));
    }
  
    @Patch('orders/:id/status')
    async updateStatus(
      @Param('id', ParseIntPipe) id: number,
      @Body() patch: OrderStatusPatchDto,
    ): Promise<EmployeeOrderDto> {
      const order = await this.orderRepo.findOne({
        where: { id },
        relations: {
          items: {
            menuItem: true,
            cupSize: true,
            toppings: { topping: true },
          },
          status: true,
        } as any,
      });
  
      if (!order) {
        throw new Error('Order not found');
      }
  
      const currentCode = order.status?.code ?? 'NEW';
      let nextCode = currentCode;
  
      if (typeof patch.isDelivered === 'boolean') {
        if (patch.isDelivered) {
          nextCode = 'COMPLETED';
        } else {
          nextCode =
            patch.isCompleted || currentCode === 'COMPLETED'
              ? 'READY'
              : 'PREPARING';
        }
      } else if (typeof patch.isCompleted === 'boolean') {
        if (patch.isCompleted) {
          nextCode = 'READY';
        } else {
          nextCode = 'PREPARING';
        }
      }
  
      const status = await this.statusRepo.findOne({
        where: { code: nextCode },
      });
  
      if (!status) {
        throw new Error(`OrderStatus with code ${nextCode} not found`);
      }
  
      order.status = status;
      const saved = await this.orderRepo.save(order);
  
      return this.mapOrderToDto(saved, 0);
    }
  }