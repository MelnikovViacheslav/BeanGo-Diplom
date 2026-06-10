// src/entities/cart/cart.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  @Get()
  getCart() {
    // временная заглушка, чтобы всё собиралось
    return {
      items: [],
      totalAmount: 0,
    };
  }
}