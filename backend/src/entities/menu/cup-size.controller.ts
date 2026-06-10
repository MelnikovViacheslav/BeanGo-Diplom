// src/entities/menu/cup-size.controller.ts
import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CupSize } from './cup-size.entity';

@Controller('menu')
export class CupSizeController {
  constructor(
    @InjectRepository(CupSize)
    private readonly cupSizeRepo: Repository<CupSize>,
  ) {}

  @Get('cup-sizes')
  async getCupSizes() {
    // отдай { id, name } для фронта
    const sizes = await this.cupSizeRepo.find();
    return sizes.map((s) => ({
      id: s.id,
      name: s.name, // или title, как у тебя в entity
    }));
  }
}