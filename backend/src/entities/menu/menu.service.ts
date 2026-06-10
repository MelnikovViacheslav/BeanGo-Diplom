// src/entities/menu/menu.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { MenuItem } from './menu-item.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(MenuItem)
    private readonly menuItemRepo: Repository<MenuItem>,
  ) {}

  private mapMenuItem(i: MenuItem) {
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
      description: i.description,
      image_url: i.image_url,

      // базовая цена “среднего” стакана для ценника
      default_size_id: defaultSize?.id ?? null,
      default_price: defaultSize ? Number(defaultSize.base_price) : null,

      sizes: sizes.map((s) => ({
        id: s.id,
        cup_size_id: s.cupSize.id,
        code: s.cupSize.code,
        name: s.cupSize.name,
        volume_l: Number(s.cupSize.volume_l),
        price: Number(s.base_price),
        is_default: s.is_default,
      })),

      toppings: (i.toppings || [])
        .filter((t) => t.is_active)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((t) => ({
          id: t.id,
          name: t.name,
          price: Number(t.price),
        })),
    };
  }

  async getMenu() {
    const categories = await this.categoryRepo.find({
      order: { sort_order: 'ASC' },
    });

    const items = await this.menuItemRepo.find({
      relations: {
        sizes: { cupSize: true },
        toppings: true,
      },
      order: { id: 'ASC' },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      items: items
        .filter((i) => i.category_id === cat.id)
        .map((i) => this.mapMenuItem(i)),
    }));
  }

  async getFeatured() {
    const items = await this.menuItemRepo.find({
      relations: {
        sizes: { cupSize: true },
        toppings: true,
      },
      order: { id: 'ASC' },
      take: 1,
    });

    return items.map((i) => this.mapMenuItem(i));
  }

  async getSeasonal() {
    const items = await this.menuItemRepo.find({
      relations: {
        sizes: { cupSize: true },
        toppings: true,
      },
      order: { id: 'ASC' },
      take: 6,
    });

    return items.map((i) => this.mapMenuItem(i));
  }
}