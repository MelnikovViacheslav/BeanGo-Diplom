// src/entities/menu/menu.controller.ts
import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuService } from './menu.service';
import { MenuItem } from './menu-item.entity';

@Controller('menu')
export class MenuController {
  constructor(
    private readonly menuService: MenuService,
    @InjectRepository(MenuItem)
    private readonly menuItemRepo: Repository<MenuItem>,
  ) {}

  @Get()
  getMenu() {
    return this.menuService.getMenu();
  }

  @Get('featured')
  getFeatured() {
    return this.menuService.getFeatured();
  }

  @Get('seasonal')
  getSeasonal() {
    return this.menuService.getSeasonal();
  }

  // временный debug-метод
  @Get('debug-items')
  async debugItems() {
    const items = await this.menuItemRepo.find({
      relations: {
        sizes: { cupSize: true },
        toppings: true,
      },
      order: { id: 'ASC' },
    });

    return items.map((i) => {
      const sizes = (i.sizes || [])
        .filter((s) => s.is_active && s.cupSize.is_active)
        .sort((a, b) => a.cupSize.sort_order - b.cupSize.sort_order);

      const defaultSize =
        sizes.find((s) => s.is_default) ||
        sizes[Math.floor(sizes.length / 2)] ||
        sizes[0] ||
        null;

      return {
        id: i.id,
        name: i.name,
        // то, что можно напрямую использовать на ценнике
        default_size_id: defaultSize?.id ?? null,
        default_price: defaultSize ? Number(defaultSize.base_price) : null,

        sizes: sizes.map((s) => ({
          id: s.id,
          cup_size_id: s.cupSize.id,
          code: s.cupSize.code,
          name: s.cupSize.name,
          volume_l: Number(s.cupSize.volume_l),
          price: Number(s.base_price),
          is_active: s.is_active,
          is_default: s.is_default,
        })),

        toppings: (i.toppings || []).map((t) => ({
          id: t.id,
          name: t.name,
          price: Number(t.price),
          is_active: t.is_active,
        })),
      };
    });
  }
}