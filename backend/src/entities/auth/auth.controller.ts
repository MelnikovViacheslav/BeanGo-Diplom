// src/entities/auth/auth.controller.ts
import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { SaveCartDto } from './dto/cart.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

class MagicLinkRequestDto {
  email!: string;
}

class MagicLinkVerifyDto {
  token!: string;
}

type JwtUserPayload = {
  id: number;
  email: string | null;
  display_name: string | null;
  roles: string[];
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('request-magic-link')
  async requestMagicLink(@Body() dto: MagicLinkRequestDto) {
    await this.authService.requestMagicLink(dto.email);
    return { message: 'Magic link отправлена, проверьте почту.' };
  }

  @Post('verify-magic-link')
  async verifyMagicLink(
    @Body() dto: MagicLinkVerifyDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { user, token } = await this.authService.verifyMagicLink(dto.token);

    (res as any).cookie('auth_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });

    return {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      phone: user.phone,
      roles: user.roles,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: Request) {
    const payload = (req as any).user as JwtUserPayload;

    const { user, cart } = await this.authService.getMe(payload.id);

    return {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      phone: user.phone,
      roles: user.roles,
      cart,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Put('me')
  async updateMe(
    @Body() dto: UpdateProfileDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const payload = (req as any).user as JwtUserPayload;

    const { user, token } = await this.authService.updateProfile(
      payload.id,
      dto,
    );

    (res as any).cookie('auth_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });

    return {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      phone: user.phone,
      roles: user.roles,
    };
  }

  // --- Корзина ---

  @UseGuards(JwtAuthGuard)
  @Get('cart')
  async getCart(@Req() req: Request) {
    const payload = (req as any).user as JwtUserPayload;
    const { cart } = await this.authService.getCart(payload.id);
    return { cart };
  }

  @UseGuards(JwtAuthGuard)
  @Post('cart')
  async saveCart(@Body() dto: SaveCartDto, @Req() req: Request) {
    const payload = (req as any).user as JwtUserPayload;
    const { cart } = await this.authService.saveCart(payload.id, dto.cart);
    return { cart };
  }
}