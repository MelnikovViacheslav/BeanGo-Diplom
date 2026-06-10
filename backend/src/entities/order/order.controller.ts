// src/entities/order/order.controller.ts
import {
  Controller,
  Post,
  Body,
  Req,
  Get,
  UseGuards,
  Logger,
} from '@nestjs/common';
import type { Request } from 'express';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

type JwtUser = {
  id: number;
  email: string | null;
  display_name: string | null;
  phone: string | null;
  roles: string[];
};

@Controller('orders')
export class OrderController {
  private readonly logger = new Logger(OrderController.name);

  constructor(private readonly orderService: OrderService) {}

  @Post()
  async createOrder(@Body() dto: CreateOrderDto, @Req() req: Request) {
    const user = (req as any).user as JwtUser | undefined;
    const userId = user?.id ?? null;

    this.logger.log(
      `createOrder controller: userId=${userId}, hasUser=${!!user}`,
    );

    const order = await this.orderService.createOrder(dto, userId);

    return {
      id: order.id,
      status_id: order.status_id,
      total_amount: order.total_amount,
      pickup_code: order.pickup_code,
      pickup_qr_payload: order.pickup_qr_payload,
      pickup_location_id: order.pickup_location_id,
      customer_phone: order.customer_phone,
      created_at: order.created_at,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/last')
  async getMyLastOrder(@Req() req: Request) {
    const user = (req as any).user as JwtUser | undefined;
    const userId = user?.id;

    if (!userId) {
      return null;
    }

    return this.orderService.getLastOrderForUser(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyOrders(@Req() req: Request) {
    const user = (req as any).user as JwtUser | undefined;
    const userId = user?.id;

    if (!userId) {
      return [];
    }

    return this.orderService.getOrdersForUser(userId);
  }
}